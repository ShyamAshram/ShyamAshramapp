
import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(20, 15, 30, 0.65)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },

  modalContent: {
    width: "100%",
    maxWidth: 430,
    backgroundColor: "#FFFFFF",
    borderRadius: 25,
    padding: 24,
    elevation: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },

  headerIcon: {
    width: 52,
    height: 52,
    borderRadius: 17,
    backgroundColor: "#F3EAF4",
    justifyContent: "center",
    alignItems: "center",
  },

  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#F4F4F5",
    justifyContent: "center",
    alignItems: "center",
  },

  closeIcon: {
    fontSize: 25,
    color: "#77717A",
    lineHeight: 28,
  },

  modalTitle: {
    fontSize: 23,
    fontFamily: "Quicksand-Bold",
    color: "#29232D",
    marginBottom: 8,
  },

  modalSubtitle: {
    fontSize: 13,
    lineHeight: 20,
    fontFamily: "Quicksand-Medium",
    color: "#85808A",
    marginBottom: 22,
  },

  paymentList: {
    gap: 11,
  },

  paymentOption: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#ECE8EE",
    borderRadius: 17,
    padding: 13,
    minHeight: 76,
  },

  optionIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 13,
  },

  cardIcon: {
    backgroundColor: "#F3EAF4",
  },

  transferIcon: {
    backgroundColor: "#EAF5F0",
  },

  cashIcon: {
    backgroundColor: "#FFF5E5",
  },

  optionInfo: {
    flex: 1,
  },

  optionTitle: {
    fontSize: 15,
    fontFamily: "Quicksand-Bold",
    color: "#302936",
    marginBottom: 4,
  },

  optionDescription: {
    fontSize: 11,
    fontFamily: "Quicksand-Medium",
    color: "#8C8790",
  },

  optionArrow: {
    fontSize: 27,
    color: "#AAA3AD",
    marginLeft: 8,
  },

  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FFF8EB",
    borderRadius: 14,
    padding: 13,
    marginTop: 19,
    gap: 9,
  },

  infoIcon: {
    fontSize: 17,
    color: "#B7791F",
    fontWeight: "bold",
  },

  infoText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 17,
    fontFamily: "Quicksand-Medium",
    color: "#80602D",
  },

  cancelButton: {
    marginTop: 17,
    alignItems: "center",
    paddingVertical: 10,
  },

  cancelText: {
    fontSize: 14,
    fontFamily: "Quicksand-Bold",
    color: "#8B858E",
  },
});

export default styles;
