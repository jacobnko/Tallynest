// 앱 전체 디자인 토큰(색상·간격·라운드·타이포)을 정의하는 단일 진실 원천
export const colors = {
  // Brand (navy)
  navyDeepest: '#0F2854',
  navyPrimary: '#1C4D8D',
  blueBright: '#4988C4',
  skySoft: '#BDE8F5',
  skyWashLight: '#E4F4FB',
  onAccent: '#FFFFFF',

  // Ink (navy-tinted text)
  ink: '#0F2854',
  ink65: 'rgba(15,40,84,0.65)',
  ink40: 'rgba(15,40,84,0.40)',
  hairline: 'rgba(15,40,84,0.12)',

  // Backgrounds (cool off-white)
  surface: '#FFFFFF',
  bgLight: '#F5F8FC',
  bgMid: '#EAF1F8',
  bgDeep: '#DDE9F5',

  // Semantic
  success: '#2E9E6B',
  warning: '#E0A43B',
  error: '#D45B4E',
  info: '#4988C4',
} as const;

// 135deg accent gradient: balance headers, app icon background
export const accentGradient = {
  colors: ['#4988C4', '#1C4D8D', '#0F2854'] as const,
  locations: [0, 0.52, 1] as const,
  start: { x: 0, y: 0 },
  end: { x: 1, y: 1 },
};

// Background gradient (~168deg)
export const bgGradient = {
  colors: ['#F5F8FC', '#EAF1F8', '#DDE9F5'] as const,
  start: { x: 0, y: 0 },
  end: { x: 0.2, y: 1 },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radii = {
  input: 12,
  button: 14,
  card: 16,
  sheet: 20,
  pill: 999,
} as const;

export const fonts = {
  display: 'Sora_600SemiBold',
  displayBold: 'Sora_700Bold',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
} as const;

export const typography = {
  display: { fontFamily: fonts.displayBold, fontSize: 32, color: colors.ink },
  title: { fontFamily: fonts.display, fontSize: 22, color: colors.ink },
  heading: { fontFamily: fonts.display, fontSize: 17, color: colors.ink },
  body: { fontFamily: fonts.body, fontSize: 15, color: colors.ink },
  bodyMedium: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.ink },
  caption: { fontFamily: fonts.body, fontSize: 13, color: colors.ink65 },
  label: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.ink65 },
} as const;

// Soft navy shadow used on cards
export const cardShadow = {
  shadowColor: colors.navyDeepest,
  shadowOpacity: 0.08,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
} as const;
