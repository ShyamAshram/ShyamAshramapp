
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  Alert,
  ScrollView,
} from "react-native";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { HOST_URL } from "../../../../utils/envconfig";
import { SafeAreaView } from "react-native-safe-area-context";
import { Arrow } from "../../icons/Icons";
import { useNavigation, useFocusEffect } from "@react-navigation/native";


interface User {
  _id: string;
  name: string;
  role: string;
}

interface ClassSchedule {
  _id: string;
  name: string;
  dayOfWeek: string;
  time: string;
  instructorId?: string | null;
}

const weekOrder = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

const COLORS = {
  primary: "#5A215E",
  primaryLight: "#F4EAF5",
  background: "#F7F6FA",
  white: "#FFFFFF",
  text: "#29232D",
  secondary: "#77717D",
  border: "#EAE6ED",
  success: "#21865B",
  successLight: "#E8F5EE",
  danger: "#C44848",
  dangerLight: "#FCEEEE",
  muted: "#A6A0AA",
};

export const Profesores = () => {
  const navigation = useNavigation<any>();

  const [users, setUsers] = useState<User[]>([]);
  const [schedules, setSchedules] = useState<ClassSchedule[]>([]);
  const [selectedClasses, setSelectedClasses] = useState<{
    [key: string]: string[];
  }>({});

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [selectedTeacher, setSelectedTeacher] = useState<User | null>(null);
  const [draftClasses, setDraftClasses] = useState<string[]>([]);

  const [scheduleSearch, setScheduleSearch] = useState("");
  const [activeDay, setActiveDay] = useState("Todos");

  const fetchData = useCallback(async () => {
    try {
      setError("");

      const token = await AsyncStorage.getItem("token");

      if (!token) {
        setError("No se encontró una sesión activa. Inicia sesión nuevamente.");
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [usersRes, schedulesRes] = await Promise.all([
        axios.get(`${HOST_URL}/api/users/users`, { headers }),
        axios.get(`${HOST_URL}/api/classes/all`, { headers }),
      ]);

      const professors: User[] = usersRes.data.filter(
        (user: User) => user.role === "profe"
      );

      const schedulesData: ClassSchedule[] = schedulesRes.data;

      setUsers(professors);
      setSchedules(schedulesData);

      const assignments: { [key: string]: string[] } = {};

      professors.forEach((professor) => {
        assignments[professor._id] = schedulesData
          .filter((schedule) => schedule.instructorId === professor._id)
          .map((schedule) => schedule._id);
      });

      setSelectedClasses(assignments);
      return assignments;
    } catch (err) {
      console.error("Error al cargar profesores y horarios:", err);
      setError("No fue posible cargar la información. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  }, []);

  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
};

  const sortedSchedules = useMemo(() => {
    return [...schedules].sort((a, b) => {
      const dayA = weekOrder.indexOf(a.dayOfWeek);
      const dayB = weekOrder.indexOf(b.dayOfWeek);

      if (dayA !== dayB) return dayA - dayB;

      return a.time.localeCompare(b.time);
    });
  }, [schedules]);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return users;

    return users.filter((user) =>
      user.name.toLowerCase().includes(query)
    );
  }, [users, search]);

  const assignedCount = Object.values(selectedClasses).reduce(
    (total, classes) => total + classes.length,
    0
  );

  const availableDays = ["Todos", ...weekOrder];

  const filteredSchedules = useMemo(() => {
    const query = scheduleSearch.trim().toLowerCase();

    return sortedSchedules.filter((schedule) => {
      const matchesDay =
        activeDay === "Todos" || schedule.dayOfWeek === activeDay;

      const matchesSearch =
        !query ||
        schedule.name.toLowerCase().includes(query) ||
        schedule.time.toLowerCase().includes(query) ||
        schedule.dayOfWeek.toLowerCase().includes(query);

      return matchesDay && matchesSearch;
    });
  }, [sortedSchedules, scheduleSearch, activeDay]);

  const openTeacherModal = async (teacher: User) => {
    const fresh = await fetchData();
    if (!fresh) return;

    setDraftClasses(fresh[teacher._id] || []);
    setScheduleSearch("");
    setActiveDay("Todos");
    setSelectedTeacher(teacher);
  };
  const [refreshingSchedules, setRefreshingSchedules] = useState(false);

  const refreshSchedules = async () => {
    try {
      setRefreshingSchedules(true);
      const token = await AsyncStorage.getItem("token");

      const { data } = await axios.get(`${HOST_URL}/api/classes/all`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Cache-Control": "no-cache",
        },
        params: { t: Date.now() }, // evita respuestas en caché
      });

      console.log("Clase recibida:", JSON.stringify(data[0], null, 2));
      setSchedules(data);
    } catch (err) {
      console.error("Error actualizando horarios:", err);
      Alert.alert("Error", "No se pudieron actualizar los horarios.");
    } finally {
      setRefreshingSchedules(false);
    }
  };

  const changeDay = (day: string) => {
    setActiveDay(day);
    refreshSchedules();
  };

  const closeTeacherModal = () => {
    if (saving) return;

    setSelectedTeacher(null);
    setDraftClasses([]);
  };

  const toggleClass = (classId: string) => {
    setDraftClasses((previous) =>
      previous.includes(classId)
        ? previous.filter((id) => id !== classId)
        : [...previous, classId]
    );
  };

  const saveAssignments = async () => {
    if (!selectedTeacher) return;

    const teacherId = selectedTeacher._id;
    const previousClasses = selectedClasses[teacherId] || [];

    const classesToAssign = draftClasses.filter(
      (id) => !previousClasses.includes(id)
    );

    const classesToUnassign = previousClasses.filter(
      (id) => !draftClasses.includes(id)
    );

    if (classesToAssign.length === 0 && classesToUnassign.length === 0) {
      closeTeacherModal();
      return;
    }

    setSaving(true);

    try {
      const token = await AsyncStorage.getItem("token");

      if (!token) {
        throw new Error("No se encontró una sesión activa.");
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      // Primero se asignan los nuevos horarios.
      for (const classId of classesToAssign) {
        await axios.post(
          `${HOST_URL}/api/classes/assign-class`,
          { teacherId, classId },
          { headers }
        );
      }

      // Después se eliminan las asignaciones anteriores.
      for (const classId of classesToUnassign) {
        await axios.post(
          `${HOST_URL}/api/classes/unassign-class`,
          { classId },
          { headers }
        );
      }

      setSelectedClasses((previous) => ({
        ...previous,
        [teacherId]: [...draftClasses],
      }));

      setSchedules((previous) =>
        previous.map((schedule) => {
          if (classesToAssign.includes(schedule._id)) {
            return { ...schedule, instructorId: teacherId };
          }

          if (classesToUnassign.includes(schedule._id)) {
            return { ...schedule, instructorId: null };
          }

          return schedule;
        })
      );

      setSelectedTeacher(null);
      setDraftClasses([]);

      Alert.alert(
        "Asignaciones actualizadas",
        "Los horarios del profesor se guardaron correctamente."
      );
    } catch (err) {
      console.error("Error actualizando asignaciones:", err);

      // Si una operación falla a mitad del proceso, recuperamos
      // el estado real desde el backend.
      await fetchData();

      Alert.alert(
        "No se pudieron guardar los cambios",
        "Se volvió a consultar el servidor para recuperar las asignaciones actuales. Revisa los horarios e intenta nuevamente."
      );
    } finally {
      setSaving(false);
    }
  };

  const renderTeacher = ({ item }: { item: User }) => {
    const assigned = selectedClasses[item._id] || [];

    return (
      <View style={styles.teacherCard}>
        <View style={styles.teacherHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {item.name?.charAt(0)?.toUpperCase() || "P"}
            </Text>
          </View>

          <View style={styles.teacherInfo}>
            <Text style={styles.teacherName}>{item.name}</Text>
            <Text style={styles.teacherSubtitle}>Profesor</Text>
          </View>

          <View style={styles.assignedBadge}>
            <Text style={styles.assignedNumber}>{assigned.length}</Text>
            <Text style={styles.assignedLabel}>HORARIOS</Text>
          </View>
        </View>

        <View style={styles.cardDivider} />

        <View style={styles.assignmentSummary}>
          <View>
            <Text style={styles.summaryTitle}>Horarios asignados</Text>
            <Text style={styles.summaryDescription}>
              {assigned.length > 0
                ? "Este profesor tiene horarios activos."
                : "Todavía no tiene horarios asignados."}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.manageButton}
            onPress={() => openTeacherModal(item)}
            activeOpacity={0.8}
          >
            <Text style={styles.manageButtonText}>
              {assigned.length > 0 ? "Administrar" : "Asignar"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>
            Cargando profesores y horarios...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Arrow color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Profesores</Text>
        </View>

        <View style={styles.centerContent}>
          <Text style={styles.emptyTitle}>No pudimos cargar los datos</Text>
          <Text style={styles.emptyDescription}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchData}>
            <Text style={styles.retryButtonText}>Intentar nuevamente</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Arrow color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>Profesores</Text>
          <Text style={styles.headerSubtitle}>
            Administración de horarios
          </Text>
        </View>
      </View>

      <FlatList
        data={filteredUsers}
        refreshing={refreshing}
        onRefresh={onRefresh}
        keyExtractor={(item) => item._id}
        renderItem={renderTeacher}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            <View style={styles.intro}>
              <Text style={styles.introTitle}>Gestión de profesores</Text>
              <Text style={styles.introDescription}>
                Administra los horarios y las clases asignadas a cada profesor.
              </Text>
            </View>

            <View style={styles.statsContainer}>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{users.length}</Text>
                <Text style={styles.statLabel}>Profesores</Text>
              </View>

              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{schedules.length}</Text>
                <Text style={styles.statLabel}>Clases</Text>
              </View>

              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{assignedCount}</Text>
                <Text style={styles.statLabel}>Asignaciones</Text>
              </View>
            </View>

            <View style={styles.searchContainer}>
              <Text style={styles.searchIcon}>⌕</Text>
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Buscar profesor..."
                placeholderTextColor={COLORS.muted}
                style={styles.searchInput}
                maxFontSizeMultiplier={1.4}
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch("")}>
                  <Text style={styles.clearSearch}>✕</Text>
                </TouchableOpacity>
              )}
            </View>

            <Text style={styles.sectionTitle}>
              Lista de profesores ({filteredUsers.length})
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>
              {users.length === 0
                ? "No hay profesores registrados"
                : "No se encontraron resultados"}
            </Text>
            <Text style={styles.emptyDescription}>
              {users.length === 0
                ? "Cuando registres profesores aparecerán aquí."
                : "Prueba con otro nombre."}
            </Text>
          </View>
        }
        ListFooterComponent={<View style={{ height: 30 }} />}
      />

      <Modal
        visible={!!selectedTeacher}
        animationType="slide"
        transparent
        onRequestClose={closeTeacherModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHandle} />

            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderInfo}>
                <Text style={styles.modalTitle}>Asignar horarios</Text>
                <Text style={styles.modalSubtitle}>
                  {selectedTeacher?.name}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.closeButton}
                onPress={closeTeacherModal}
                disabled={saving}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.selectionSummary}>
              <Text style={styles.selectionSummaryText}>
                {draftClasses.length} horarios seleccionados
              </Text>
              <TouchableOpacity
                onPress={() => setDraftClasses([])}
                disabled={saving || draftClasses.length === 0}
              >
                <Text
                  style={[
                    styles.clearSelection,
                    draftClasses.length === 0 && { opacity: 0.4 },
                  ]}
                >
                  Limpiar
                </Text>
              </TouchableOpacity>
            </View>

            <TextInput
              value={scheduleSearch}
              onChangeText={setScheduleSearch}
              placeholder="Buscar clase, día u hora..."
              placeholderTextColor={COLORS.muted}
              style={styles.modalSearch}
              editable={!saving}
            />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.daysContainer}
              contentContainerStyle={styles.daysContent}
            >
              {availableDays.map((day) => {
                const active = activeDay === day;

                return (
                  <TouchableOpacity
                    key={day}
                    onPress={() => changeDay(day)}
                    style={[
                      styles.dayChip,
                      active && styles.dayChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayChipText,
                        active && styles.dayChipTextActive,
                      ]}
                    >
                      {day}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <FlatList
              data={filteredSchedules}
              keyExtractor={(item) => item._id}
              showsVerticalScrollIndicator={false}
              style={styles.scheduleList}
              renderItem={({ item }) => {
                const isSelected = draftClasses.includes(item._id);

                // No permitimos seleccionar una clase que ya pertenece
                // a otro profesor.
                const assignedToAnotherTeacher =
                  !!item.instructorId &&
                  item.instructorId !== selectedTeacher?._id &&
                  !isSelected;

                return (
                  <TouchableOpacity
                    style={[
                      styles.scheduleItem,
                      isSelected && styles.scheduleItemSelected,
                      assignedToAnotherTeacher && styles.scheduleItemDisabled,
                    ]}
                    onPress={() => {
                      if (!saving && !assignedToAnotherTeacher) {
                        toggleClass(item._id);
                      }
                    }}
                    disabled={saving || assignedToAnotherTeacher}
                    activeOpacity={0.75}
                  >
                    <View
                      style={[
                        styles.checkbox,
                        isSelected && styles.checkboxSelected,
                      ]}
                    >
                      {isSelected && (
                        <Text style={styles.checkmark}>✓</Text>
                      )}
                    </View>

                    <View style={styles.scheduleInfo}>
                      <Text style={styles.scheduleName}>{item.name}</Text>
                      <Text style={styles.scheduleDetails}>
                        {item.dayOfWeek} · {item.time}
                      </Text>
                      {assignedToAnotherTeacher && (
                        <Text style={styles.alreadyAssigned}>
                          Asignada a otro profesor
                        </Text>
                      )}
                    </View>

                    {isSelected && (
                      <View style={styles.selectedIndicator}>
                        <Text style={styles.selectedIndicatorText}>
                          Seleccionado
                        </Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              }}
              ListEmptyComponent={
                <View style={styles.emptySchedules}>
                  <Text style={styles.emptyDescription}>
                    No hay horarios disponibles para esta búsqueda.
                  </Text>
                </View>
              }
            />

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={closeTeacherModal}
                disabled={saving}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.saveButton,
                  saving && styles.saveButtonDisabled,
                ]}
                onPress={saveAssignments}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveButtonText}>Guardar cambios</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: 21,
    fontWeight: "800",
  },
  headerSubtitle: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 12,
    marginTop: 3,
  },
  listContent: {
    paddingHorizontal: 18,
    paddingTop: 22,
    paddingBottom: 30,
  },
  intro: {
    marginBottom: 20,
  },
  introTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.text,
  },
  introDescription: {
    fontSize: 13,
    color: COLORS.secondary,
    lineHeight: 20,
    marginTop: 6,
  },
  statsContainer: {
    flexDirection: "row",
    marginBottom: 22,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 8,
    alignItems: "center",
    marginRight: 9,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statNumber: {
    fontSize: 23,
    fontWeight: "800",
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 5,
    fontWeight: "600",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    marginBottom: 24,
    height: 50,
  },
  searchIcon: {
    fontSize: 24,
    color: COLORS.secondary,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    outlineStyle: "none" as any,
  },
  clearSearch: {
    fontSize: 16,
    color: COLORS.secondary,
    padding: 5,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 14,
  },
  teacherCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 17,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  teacherHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.primary,
  },
  teacherInfo: {
    flex: 1,
  },
  teacherName: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.text,
  },
  teacherSubtitle: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 4,
  },
  assignedBadge: {
    backgroundColor: COLORS.successLight,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: "center",
  },
  assignedNumber: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.success,
  },
  assignedLabel: {
    fontSize: 8,
    fontWeight: "800",
    color: COLORS.success,
    marginTop: 2,
  },
  cardDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 16,
  },
  assignmentSummary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.text,
  },
  summaryDescription: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 4,
  },
  manageButton: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: 11,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  manageButtonText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "800",
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 45,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.text,
    textAlign: "center",
  },
  emptyDescription: {
    fontSize: 13,
    color: COLORS.secondary,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
  },
  centerContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 25,
  },
  loadingText: {
    fontSize: 13,
    color: COLORS.secondary,
    marginTop: 14,
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: 22,
    paddingVertical: 13,
    marginTop: 20,
  },
  retryButtonText: {
    color: COLORS.white,
    fontWeight: "800",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(25,15,30,0.55)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    height: "91%",
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    paddingTop: 10,
    paddingHorizontal: 18,
    paddingBottom: 18,
  },
  modalHandle: {
    width: 42,
    height: 5,
    borderRadius: 5,
    backgroundColor: "#D8D2DC",
    alignSelf: "center",
    marginBottom: 17,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 17,
  },
  modalHeaderInfo: {
    flex: 1,
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: COLORS.text,
  },
  modalSubtitle: {
    fontSize: 13,
    color: COLORS.secondary,
    marginTop: 4,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "#EEEAF0",
    alignItems: "center",
    justifyContent: "center",
  },
  closeButtonText: {
    color: COLORS.secondary,
    fontSize: 17,
  },
  selectionSummary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: COLORS.primaryLight,
    padding: 13,
    borderRadius: 12,
    marginBottom: 13,
  },
  selectionSummaryText: {
    color: COLORS.primary,
    fontWeight: "800",
    fontSize: 12,
  },
  clearSelection: {
    color: COLORS.danger,
    fontWeight: "700",
    fontSize: 12,
  },
  modalSearch: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 46,
    fontSize: 13,
    color: COLORS.text,
    marginBottom: 13,
  },
  daysContainer: {
    maxHeight: 42,
    marginBottom: 13,
  },
  daysContent: {
    alignItems: "center",
  },
  dayChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dayChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  dayChipText: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.secondary,
  },
  dayChipTextActive: {
    color: COLORS.white,
  },
  scheduleList: {
    flex: 1,
  },
  scheduleItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 13,
    marginBottom: 9,
  },
  scheduleItemSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  scheduleItemDisabled: {
    opacity: 0.48,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: "#C9C1CD",
    marginRight: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  checkmark: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "800",
  },
  scheduleInfo: {
    flex: 1,
  },
  scheduleName: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.text,
  },
  scheduleDetails: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 5,
  },
  alreadyAssigned: {
    color: COLORS.danger,
    fontSize: 10,
    fontWeight: "700",
    marginTop: 4,
  },
  selectedIndicator: {
    backgroundColor: COLORS.successLight,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
  },
  selectedIndicatorText: {
    color: COLORS.success,
    fontSize: 9,
    fontWeight: "800",
  },
  emptySchedules: {
    padding: 30,
    alignItems: "center",
  },
  modalFooter: {
    flexDirection: "row",
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: 8,
  },
  cancelButton: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#EEEAF0",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  cancelButtonText: {
    color: COLORS.secondary,
    fontWeight: "800",
    fontSize: 13,
  },
  saveButton: {
    flex: 1.5,
    height: 48,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  saveButtonDisabled: {
    opacity: 0.65,
  },
  saveButtonText: {
    color: COLORS.white,
    fontWeight: "800",
    fontSize: 13,
  },
});
