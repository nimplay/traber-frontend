import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function NativeMap() {
    return (
        <View style={styles.container}>
            <Text style={styles.text}>Map is not available on Web</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#212121',
        alignItems: 'center',
        justifyContent: 'center',
    },
    text: {
        color: '#757575',
    }
});
