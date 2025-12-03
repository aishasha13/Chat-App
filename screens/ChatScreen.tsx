import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  StyleSheet,
  Image,
  Alert,
} from "react-native";

import { signOut } from "firebase/auth";
import { auth } from "../firebase";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { launchImageLibrary } from "react-native-image-picker";

import {
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
} from "../firebase";
import { messagesCollection } from "../firebase";

import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";

type MessageType = {
  id: string;
  text?: string;
  image?: string;
  user: string;
  createdAt: any;
};

type Props = NativeStackScreenProps<RootStackParamList, "Chat">;

const STORAGE_KEY = "chat_history";

const saveMessagesToLocal = async (messages: MessageType[]) => {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
};

const loadMessagesFromLocal = async () => {
  const data = await AsyncStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

export default function ChatScreen({ route }: Props) {
  const { name } = route.params;
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<MessageType[]>([]);

  // === LOAD OFFLINE CHAT ===
  useEffect(() => {
    const loadLocal = async () => {
      const local = await loadMessagesFromLocal();
      setMessages(local);
    };
    loadLocal();
  }, []);


  useEffect(() => {
    const q = query(messagesCollection, orderBy("createdAt", "asc"));

    const unsub = onSnapshot(q, (snapshot) => {
      const list: MessageType[] = [];

      snapshot.forEach((doc) => {
        list.push({
          id: doc.id,
          ...(doc.data() as Omit<MessageType, "id">),
        });
      });

      setMessages(list);
      saveMessagesToLocal(list);
    });

    return () => unsub();
  }, []);

  const sendMessage = async () => {
    if (!message.trim()) return;

    await addDoc(messagesCollection, {
      text: message,
      user: name,
      createdAt: serverTimestamp(),
    });

    setMessage("");
  };

 
  const pickImage = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.5, 
        maxWidth: 800,
        maxHeight: 800,
        includeBase64: true, 
      },
      async (response) => {
        if (response.didCancel) {
          return;
        }

        if (response.errorCode) {
          Alert.alert('Error', response.errorMessage || 'Gagal buka galeri');
          return;
        }

        if (response.assets && response.assets[0]) {
          const asset = response.assets[0];
          
        
          if (asset.fileSize && asset.fileSize > 1000000) {
            Alert.alert('Error', 'Gambar terlalu besar! Max 1MB');
            return;
          }

          try {
            
            const base64Image = `data:${asset.type};base64,${asset.base64}`;
            
            await addDoc(messagesCollection, {
              image: base64Image,
              user: name,
              createdAt: serverTimestamp(),
            });
            
            Alert.alert('Sukses', 'Gambar berhasil dikirim!');
            
          } catch (error) {
            console.error('Error kirim gambar:', error);
            Alert.alert('Error', 'Gagal kirim gambar');
          }
        }
      }
    );
  };

  const renderItem = ({ item }: { item: MessageType }) => (
    <View
      style={[
        styles.msgBox,
        item.user === name ? styles.myMsg : styles.otherMsg,
      ]}
    >
      <Text style={styles.sender}>{item.user}</Text>

      {item.text ? <Text>{item.text}</Text> : null}

      {item.image ? (
        <Image
          source={{ uri: item.image }}
          style={{ width: 200, height: 200, borderRadius: 10, marginTop: 5 }}
        />
      ) : null}
    </View>
  );

  return (
    <View style={{ flex: 1 }}>

      {/* LOGOUT */}
      <View style={{ padding: 10 }}>
        <Button title="Logout" color="hotpink" onPress={() => signOut(auth)} />
      </View>

      {/* LIST */}
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 10 }}
      />

      {/* INPUT + FOTO */}
      <View style={styles.inputRow}>
        <Button title="📷" color="hotpink" onPress={pickImage} />

        <TextInput
          style={styles.input}
          placeholder="Ketik pesan..."
          value={message}
          onChangeText={setMessage}
        />

        <Button title="Kirim" color="hotpink" onPress={sendMessage} />
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  msgBox: {
    padding: 12,
    marginVertical: 6,
    borderRadius: 14,
    maxWidth: "80%",
  },

  myMsg: {
    backgroundColor: "#ffb3d9", // pink muda
    alignSelf: "flex-end",
  },

  otherMsg: {
    backgroundColor: "#f1f1f1",
    alignSelf: "flex-start",
  },

  sender: {
    fontWeight: "bold",
    marginBottom: 4,
    fontSize: 12,
    color: "#444",
  },

  inputRow: {
    flexDirection: "row",
    padding: 10,
    borderTopWidth: 1,
    borderColor: "#e0e0e0",
    backgroundColor: "#fff",
    alignItems: "center",
    gap: 8,
  },

  input: {
    flex: 1,
    borderWidth: 1,
    padding: 10,
    borderRadius: 14,
    borderColor: "#ff69b4",
    backgroundColor: "#fff",
  },

  cameraBtn: {
    backgroundColor: "hotpink",
    width: 42,
    height: 42,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
  },

  cameraText: {
    color: "white",
    fontSize: 22,
    marginTop: -2,
  },

  sendBtn: {
    backgroundColor: "hotpink",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 14,
  },

  sendText: {
    color: "white",
    fontWeight: "bold",
  },
});
