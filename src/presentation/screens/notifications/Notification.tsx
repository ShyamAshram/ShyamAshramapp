import React, { Component } from 'react'
import { Text, View, SafeAreaView } from 'react-native'
import { globalStyles } from '../../../config/theme/index.ts'
import { ScrollView } from 'react-native-gesture-handler';
import NotificationUi from '../../components/ui/Notis';

export const Alerts = () => {


    return (
        <View style={globalStyles.screen}>
            <View>
                <NotificationUi />
            </View>
        </View>
    )

}