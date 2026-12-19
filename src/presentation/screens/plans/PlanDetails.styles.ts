import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F7F6F8',
  },

  header: {
    backgroundColor: '#321B38',
    paddingHorizontal: 20,
    paddingBottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
  },

  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },

  headerEyebrow: {
    color: '#CDB6D0',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2,
  },

  headerTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
    marginTop: 3,
  },

  headerRight: {
    width: 40,
  },

  scrollContent: {
    paddingHorizontal: 19,
    paddingTop: 20,
  },

  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },

  emptyText: {
    color: '#6F6475',
    fontSize: 14,
    textAlign: 'center',
  },

  // HERO

  heroCard: {
    backgroundColor: '#5A215E',
    borderRadius: 24,
    padding: 23,
    minHeight: 235,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
  },

  logo: {
    width: 54,
    height: 44,
    marginBottom: 19,
  },

  planBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.13)',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
    gap: 7,
  },

  planBadgeDot: {
    width: 6,
    height: 6,
    borderRadius: 4,
    backgroundColor: '#DCC3DF',
  },

  planBadgeText: {
    color: '#E9D9EB',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },

  heroTitle: {
    color: '#FFFFFF',
    fontSize: 29,
    fontWeight: '800',
    marginTop: 16,
  },

  heroDescription: {
    color: '#E3D2E5',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 8,
    maxWidth: '85%',
  },

  heroDecoration: {
    position: 'absolute',
    right: -45,
    top: 25,
  },

  decorationCircleOne: {
    width: 150,
    height: 150,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },

  decorationCircleTwo: {
    position: 'absolute',
    width: 105,
    height: 105,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    top: 22,
    left: 22,
  },

  heroBottom: {
    marginTop: 22,
  },

  heroBottomText: {
    color: '#D4B8D7',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.5,
  },

  // SECTIONS

  section: {
    marginTop: 28,
  },

  sectionEyebrow: {
    color: '#A17BA5',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.7,
  },

  sectionTitle: {
    color: '#302439',
    fontSize: 21,
    fontWeight: '800',
    marginTop: 5,
  },

  sectionDescription: {
    color: '#99919C',
    fontSize: 12,
    marginTop: 6,
    marginBottom: 15,
  },

  // BENEFITS

  benefitsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 17,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: '#EFEBF0',
  },

  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    gap: 13,
  },

  benefitIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#F5EDF6',
    justifyContent: 'center',
    alignItems: 'center',
  },

  benefitIconText: {
    color: '#5A215E',
    fontSize: 21,
    fontWeight: '700',
  },

  benefitTitle: {
    color: '#342A3A',
    fontSize: 12,
    fontWeight: '800',
  },

  benefitDescription: {
    color: '#9B94A0',
    fontSize: 10,
    marginTop: 5,
    lineHeight: 16,
  },

  benefitDivider: {
    height: 1,
    backgroundColor: '#F1EEF2',
  },

  // PRICES

  priceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 19,
    padding: 18,
    borderWidth: 1,
    borderColor: '#EFEBF0',
    marginBottom: 12,
  },

  priceCardFeatured: {
    borderColor: '#DCC9DF',
    borderWidth: 1.5,
  },

  priceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },

  priceIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: '#F5EDF6',
    justifyContent: 'center',
    alignItems: 'center',
  },

  priceIconFeatured: {
    backgroundColor: '#5A215E',
  },

  priceIconText: {
    color: '#5A215E',
    fontSize: 22,
    fontWeight: '800',
  },

  priceIconTextFeatured: {
    color: '#FFFFFF',
  },

  priceTitle: {
    color: '#342A3A',
    fontSize: 13,
    fontWeight: '800',
  },

  priceDescription: {
    color: '#A29AA5',
    fontSize: 10,
    marginTop: 4,
  },

  discountBadge: {
    backgroundColor: '#E9F6EF',
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },

  discountText: {
    color: '#26835C',
    fontSize: 8,
    fontWeight: '800',
  },

  priceValue: {
    color: '#5A215E',
    fontSize: 27,
    fontWeight: '800',
    marginTop: 17,
  },

  manualNote: {
    color: '#9C95A0',
    fontSize: 10,
    lineHeight: 16,
    marginTop: 6,
  },

  // SECURITY

  securityCard: {
    backgroundColor: '#F0EDF4',
    borderRadius: 16,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },

  securityIcon: {
    width: 35,
    height: 35,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  securityIconText: {
    color: '#5A215E',
    fontSize: 19,
    fontWeight: '800',
  },

  securityTitle: {
    color: '#45344A',
    fontSize: 11,
    fontWeight: '800',
  },

  securityDescription: {
    color: '#8E8492',
    fontSize: 10,
    lineHeight: 16,
    marginTop: 4,
  },

  // FOOTER

  bottomContainer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#EEEAF0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 10,
  },

  bottomInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 13,
  },

  bottomLabel: {
    color: '#A69CA9',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1,
  },

  bottomPlan: {
    color: '#342A3A',
    fontSize: 13,
    fontWeight: '800',
    marginTop: 4,
  },

  bottomPrice: {
    color: '#5A215E',
    fontSize: 20,
    fontWeight: '800',
  },

  buyButton: {
    height: 54,
    backgroundColor: '#5A215E',
    borderRadius: 15,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#5A215E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },

  buyButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },

  buyButtonArrow: {
    color: '#FFFFFF',
    fontSize: 20,
  },

  // ACTIVATION MODAL

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(24,15,29,0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 22,
  },

  activationModal: {
    width: '100%',
    maxWidth: 410,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
  },

  warningIcon: {
    width: 62,
    height: 62,
    borderRadius: 21,
    backgroundColor: '#FFF2DF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 17,
  },

  warningIconText: {
    color: '#D99432',
    fontSize: 34,
    fontWeight: '800',
  },

  activationTitle: {
    color: '#302439',
    fontSize: 21,
    fontWeight: '800',
    textAlign: 'center',
  },

  activationDescription: {
    color: '#8F8794',
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 12,
  },

  activationHighlight: {
    color: '#5A215E',
    fontWeight: '800',
  },

  activationInfo: {
    width: '100%',
    backgroundColor: '#F7F3F8',
    borderRadius: 14,
    padding: 15,
    marginVertical: 20,
  },

  activationInfoTitle: {
    color: '#5A215E',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 7,
  },

  activationInfoText: {
    color: '#827986',
    fontSize: 11,
    lineHeight: 18,
  },

  whatsappButton: {
    width: '100%',
    height: 52,
    backgroundColor: '#168C62',
    borderRadius: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },

  whatsappButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },

  whatsappArrow: {
    color: '#FFFFFF',
    fontSize: 20,
  },

  dismissButton: {
    padding: 13,
    marginTop: 5,
  },

  dismissText: {
    color: '#8D8491',
    fontSize: 12,
    fontWeight: '700',
  },

  // STRIPE

  stripeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 19,
    marginTop: 22,
    borderWidth: 1,
    borderColor: '#EEEAF0',
  },

  stripeTitle: {
    color: '#342A3A',
    fontSize: 19,
    fontWeight: '800',
  },

  stripeDescription: {
    color: '#99919C',
    fontSize: 11,
    marginTop: 6,
    marginBottom: 18,
  },

  stripeError: {
    color: '#C62828',
    fontSize: 12,
    marginTop: 12,
  },

  stripePayButton: {
    backgroundColor: '#5A215E',
    padding: 15,
    borderRadius: 13,
    marginTop: 20,
  },

  stripePayButtonDisabled: {
    opacity: 0.55,
  },

  stripePayText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '800',
    fontSize: 13,
  },

  stripeCancel: {
    padding: 12,
    marginTop: 6,
  },

  stripeCancelText: {
    color: '#827986',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
  },

  // MESSAGES AND LOADING

  messageCard: {
    backgroundColor: '#E9F5EE',
    borderRadius: 13,
    padding: 14,
    marginTop: 18,
  },

  messageCardError: {
    backgroundColor: '#FDECEC',
  },

  messageText: {
    color: '#28764F',
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 19,
  },

  messageTextError: {
    color: '#B3261E',
  },

  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(30,20,35,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
  },

  loadingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 25,
    alignItems: 'center',
    minWidth: 180,
  },

  loadingText: {
    color: '#5A215E',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 13,
  },
});

export default styles;