import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";

import {
  auth,
  createUserWithEmailAndPassword,
  db,
} from "../firebase";

import { doc, setDoc } from "firebase/firestore";

import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";

type Props = NativeStackScreenProps<RootStackParamList, "Register">;

export default function RegisterScreen({ navigation }: Props) {
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = async () => {
    try {
      // REGISTER 
      const userCred = await createUserWithEmailAndPassword(auth, email, password);
      const uid = userCred.user.uid;

      // SIMPAN DATA
      await setDoc(doc(db, "mahasiswa", uid), {
        nama: nama,
        email: email
      });

      Alert.alert("Registrasi Berhasil!");
      navigation.replace("Login");


    } catch (e: any) {
      Alert.alert("Gagal Mendaftar", e.message);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.box}>
        <Text style={styles.title}>Daftar Akun</Text>

        <TextInput
          style={styles.input}
          placeholder="Nama"
          value={nama}
          onChangeText={setNama}
        />

        <TextInput
          style={styles.input}
          placeholder="Email"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity style={styles.registerBtn} onPress={handleRegister}>
          <Text style={styles.registerText}>Daftar</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.loginBtn} onPress={() => navigation.navigate("Login")}>
            <Text style={styles.loginText}>Sudah punya akun? Login</Text>
        </TouchableOpacity>

      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  box: {
    width: "85%",
    padding: 25,
    borderRadius: 20,
    backgroundColor: "#f9f9f9",
    elevation: 4,
  },
  title: { fontSize: 26, fontWeight: "bold", textAlign: "center", marginBottom: 25 },
  input: {
    width: "100%",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    marginBottom: 15,
  },
  registerBtn: {
    backgroundColor: "hotpink",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  registerText: { color: "#fff", fontSize: 17, fontWeight: "bold" },
  loginBtn: { padding: 12, borderRadius: 12, alignItems: "center", marginTop: 12 },
  loginText: { color: "hotpink", fontSize: 15, fontWeight: "bold" },
});
