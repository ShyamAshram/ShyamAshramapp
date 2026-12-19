import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
    mainContainer: {
      flex: 1,
      
      backgroundColor: '#FFF',
    },
    globalMargin: {
      paddingHorizontal: 16,
    },
    scrollContent: {
      paddingBottom: 100,
    },
    title2: {
      fontSize: 20,
      fontWeight: 'bold',
      color: 'white',
      textAlign: 'center',
    },
    overlay: {
      backgroundColor:'#fff',
      shadowColor: "#000",
      shadowOffset: { width: 2, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
      alignItems: 'center',
      alignContent:'center',
      justifyContent:'center',
      borderRadius:100,
      marginVertical: 10,
      width:60,
      height:60,
    },
    logo: {
      width: 100,
      height: 100,
    },
    price: {
      fontSize: 16,
      fontWeight: 'bold',
      textAlign: 'center',
      color: '#fff'
    },
    description: {
      fontSize: 14,
      marginBottom: 10,
      textAlign: 'center',
      color: '#1C495E',
    },
    cardtextTop:{
      marginLeft: 10,
      width: '80%'
    },
    cardtextPrice:{
      marginLeft: 10,
      justifyContent:'space-around',
      alignContent:'center',
      alignItems:'center',
      flexDirection:'row',
      width: '80%'
    },
    cardTop:{
      marginTop:20,
      flexDirection: 'row', 
      width: '100%',
      padding:10,
      backgroundColor:'#fff',
      shadowColor: "#000",
      shadowOffset: { width: 2, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
    },
    cardbottom:{
      marginTop:20,
      flexDirection: 'row',
      borderRadius:50,
      width: '100%',
      height:'6%',
      backgroundColor:'#5a615e',
      shadowColor: "#000",
      shadowOffset: { width: 2, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
    },
    contPayment:{
      width:'100%', 
      justifyContent:'center', 
      alignItems:'center', 
      marginTop:20
    },
    subtitle: {
      fontSize: 15,
      fontWeight: 'bold',
      marginVertical: 8,
      textAlign:'center',
      color: '#D9A404',
    },
    listItem: {
      fontSize: 16,
      marginBottom: 6,
      marginLeft: 16,
      color: '#1C495E',
    },
    paymentContainer: {
      height:60,
      width:'60%',
      alignContent:'center',
      justifyContent:'center',
      alignItems:'center',
      backgroundColor:'#5a215e',
      borderRadius:20,
      alignItems: 'center',
    },
    qr: {
      width: 120,
      height: 120,
    },
    paymentText: {
      fontSize: 18,
      textAlign:'center',
      color: '#fff',
      marginTop: 8,
      fontWeight: 'bold',
    },
    modalOverlay:{
      flex:1,
      backgroundColor:'rgba(0,0,0,0.5)',
      justifyContent:'center',
      alignItems:'center'
    },

    modalContent:{
      width:'85%',
      backgroundColor:'#fff',
      borderRadius:15,
      padding:20
    },

    modalTitle:{
      fontSize:14,
      fontWeight:'bold',
      marginBottom:15
    },

    paymentOption:{
      padding:15,
      borderBottomWidth:1,
      borderColor:'#eee'
    },

stripeContainer: {
  backgroundColor: '#FFFFFF',
  padding: 20,
  borderRadius: 16,
  margin: 15,
},
stripeTitle: {
  fontSize: 18,
  fontWeight: 'bold',
  marginBottom: 15,
  color: '#263c59',
},
stripeButton: {
  backgroundColor: '#263c59',
  padding: 15,
  borderRadius: 10,
  marginTop: 20,
  alignItems: 'center',
},
stripeButtonText: {
  color: '#FFFFFF',
  fontWeight: 'bold',
},
disabledButton: {
  opacity: 0.5,
},
errorMessage: {
  color: '#c62828',
  marginTop: 12,
},
messageContainer: {
  backgroundColor: '#F1F5F9',
  padding: 14,
  marginHorizontal: 15,
  marginTop: 12,
  borderRadius: 10,
},
messageText: {
  color: '#334155',
  textAlign: 'center',
  fontSize: 13,
},

  });

  export default styles;