
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import Navigator from './presentation/navigator/Navigator.web';

export const App = () => {
  return (
    <NavigationContainer
      documentTitle={{ enabled: false, formatter: (options) => `${options?.routeName} - Yoga Ashram` }}
    >
      <Navigator />
    </NavigationContainer>
  );
};
