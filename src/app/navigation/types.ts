// 네비게이션 스택/탭 파라미터 타입 정의
export type RootStackParamList = {
  Tabs: undefined;
  AddExpense: { id?: string } | undefined;
};

export type TabParamList = {
  Home: undefined;
  Insights: undefined;
  Settings: undefined;
};
