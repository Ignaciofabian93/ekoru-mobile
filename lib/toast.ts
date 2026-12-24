import Toast from "react-native-toast-message";

interface ToastOptions {
  title?: string;
  message?: string;
}

export function showSuccess({ title, message }: ToastOptions) {
  Toast.show({ type: "success", text1: title, text2: message, visibilityTime: 3000 });
}

export function showError({ title, message }: ToastOptions) {
  Toast.show({ type: "error", text1: title, text2: message, visibilityTime: 4000 });
}

export function showInfo({ title, message }: ToastOptions) {
  Toast.show({ type: "info", text1: title, text2: message, visibilityTime: 3000 });
}
