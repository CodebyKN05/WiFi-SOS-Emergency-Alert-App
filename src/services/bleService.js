import { Platform, PermissionsAndroid, Alert } from 'react-native';

export const BAND_NAME = "SOS Band";
export const SERVICE_UUID = "0000feed-0000-1000-8000-00805f9b34fb";
export const CHARACTERISTIC_UUID = "0000beef-0000-1000-8000-00805f9b34fb";

export async function requestBluetoothPermission() {
  if (Platform.OS === 'android') {
    if (Platform.Version >= 31) {
      const granted = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
      ]);
      if (granted['android.permission.BLUETOOTH_CONNECT'] !== 'granted' || granted['android.permission.BLUETOOTH_SCAN'] !== 'granted') {
        Alert.alert("Permission Denied", "Bluetooth permissions are required to connect to the SOS band.");
        return false;
      }
    } else {
        const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
            Alert.alert("Permission Denied", "Location permission is required for BLE on older Android versions.");
            return false;
        }
    }
  }
  return true;
}