import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import MateriaCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

export const Book = ({color = '#FFF'}) => <Ionicons name="book" color={color} size={15} />;
export const Notification = ({color='#FFF'}) => <Ionicons name='notifications' color={color} size={15} />;
export const Calendario = ({color = '#544444 '}) => <Ionicons name='calendar' color={color} size={15} />;
export const Setting = () => <Ionicons name='settings' color={'#544444'} size={15} />;
export const List = () => <Ionicons name='list' color={'#544444'} size={15} />;
export const Add = () => <Ionicons name='add-circle' color={'#D9A404'} size={30} style={{ padding: 10 }} />;
export const Add2 = ({color='FFF'}) => <Ionicons name='add-circle' color={color} size={20} style={{ padding: 10 }} />;
export const Googleicon = () => <Ionicons name='logo-google' color={'white'} size={30} />
export const Set = ({ color = '#FFF'}) => (<Ionicons name='log-in-outline' color={color} size={30} />);
export const Facebook = () => <Ionicons name='logo-facebook' color={'#3b5998'} size={30} />
export const Instagram = () => <Ionicons name='logo-instagram' color={'#bc2a8d'} size={30} />
export const Menu = () => <Ionicons name="menu-outline" color={'#33AB91'} size={30} />
export const WhatsApp = () => <Ionicons name="logo-whatsapp" color={'#fff'} size={20} />
export const Email = ( { color = '#FFF'}) => <Ionicons name="mail-outline" color={color} size={20} />
export const Download = () => <Ionicons name="download-outline" color={'#fff'} size={20} />
export const Person = () => <FontAwesome name='user-plus' color={'#11688C'} size={29} />
export const Form = ({color='#11688C', size=30}) => <MateriaCommunityIcons name='form-select' color={color} size={size}/>
export const ListForm = () => <MateriaCommunityIcons name='list-status' color={'#11688C'} size={30}/>
export const Profesores = () => <MateriaCommunityIcons name='calendar-account' color={'#11688C'} size={30}/>
export const Clock =() => <MateriaCommunityIcons name='clock-check-outline' color={'#D9A404'} size={25}/>
export const Key = ({color = '#11688C', size = 25}) => <MateriaCommunityIcons name='key' color={color} size={size} />
export const Card =({color = '#D9A404', size = 25}) => <MateriaCommunityIcons name='credit-card' color={color} size={size} />
export const Cash = ({color = '#00a653', size = 25}) => <MateriaCommunityIcons name='cash' color={color} size={size} />
export const Check = () => <MateriaCommunityIcons name='check' color={'#00a653'} size={30} />
export const Close = () => <MateriaCommunityIcons name='close' color={'#cc1818'} size={30} />
export const Arrow = ({color = '#11688C'}) => <Ionicons name='arrow-back' color={color} size={30} />

