import { useEffect } from 'react';
import { Provider } from 'react-redux';
import { StatusBar } from 'expo-status-bar';
import AppNavigator from '@/navigation/AppNavigator';
import { store } from '@/store/store';
import { loadSession } from '@/store/authSlice';
import { useAppDispatch } from '@/store/hooks';

const Bootstrap = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(loadSession());
  }, [dispatch]);

  return <AppNavigator />;
};

const App = () => {
  return (
    <Provider store={store}>
      <StatusBar style="dark" />
      <Bootstrap />
    </Provider>
  );
};

export default App;
