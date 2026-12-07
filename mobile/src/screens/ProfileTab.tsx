import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { UserRound, Phone, ShieldCheck, LogOut, AudioLines } from "lucide-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const C = {
  bg: "#F6F3EC",
  primary: "#355C4B",
  blue: "#355C4B",
  green: "#355C4B",
  text: "#292B26",
  muted: "#85857D",
  white: "#FFFEFA",
  border: "#E6DFD3",
  terracotta: "#C47C60",
};

type Props = {
  phoneNumber: string;
  onSignOut: () => void;
};

export default function ProfileTab({ phoneNumber, onSignOut }: Props) {
  const signOut = async () => {
    await AsyncStorage.removeItem("token");
    onSignOut();
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.brandHeader}>
        <View style={styles.logo}>
          <AudioLines size={20} color={C.white} />
        </View>
        <Text style={styles.brandName}>Pulse</Text>
      </View>

      <Text style={styles.heading}>Your profile</Text>
      <Text style={styles.subtitle}>A little space that's just yours.</Text>

      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <UserRound color={C.blue} size={35} />
        </View>
        <Text style={styles.name}>Hello, there.</Text>
        <Text style={styles.description}>Welcome to your Pulse space.</Text>

        <View style={styles.divider} />

        <View style={styles.detailRow}>
          <Phone color={C.blue} size={19} />
          <View>
            <Text style={styles.label}>PHONE NUMBER</Text>
            <Text style={styles.value}>{phoneNumber}</Text>
          </View>
        </View>
      </View>

      <View style={styles.privacyCard}>
        <ShieldCheck color={C.green} size={21} />
        <View style={{ flex: 1 }}>
          <Text style={styles.privacyTitle}>Your privacy matters</Text>
          <Text style={styles.privacyText}>
            Your conversations and payments are private.
          </Text>
        </View>
      </View>

      <TouchableOpacity style={styles.signOut} onPress={signOut}>
        <LogOut color="#B44D4D" size={18} />
        <Text style={styles.signOutText}>Sign out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    width: "100%",
    maxWidth: 430,
    alignSelf: "center",
    backgroundColor: C.bg,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 23,
    paddingTop: 45,
    paddingBottom: 35,
  },
  heading: {
    fontFamily: "Bold",
    fontSize: 29,
    color: C.text,
  },
  subtitle: {
    fontFamily: "Regular",
    color: C.muted,
    fontSize: 13,
    marginTop: 8,
  },
  profileCard: {
    backgroundColor: C.white,
    borderRadius: 19,
    padding: 22,
    alignItems: "center",
    marginTop: 30,
    borderWidth: 1,
    borderColor: C.border,
  },
  avatar: {
    width: 75,
    height: 75,
    borderRadius: 38,
    backgroundColor: "#DCE8F3",
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    fontFamily: "Bold",
    fontSize: 21,
    color: C.text,
    marginTop: 14,
  },
  description: {
    fontFamily: "Regular",
    color: C.muted,
    fontSize: 12,
    marginTop: 5,
  },
  divider: {
    height: 1,
    backgroundColor: C.border,
    width: "100%",
    marginVertical: 23,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    alignSelf: "flex-start",
  },
  label: {
    fontFamily: "Bold",
    fontSize: 9,
    color: C.muted,
    letterSpacing: 1.2,
  },
  value: {
    fontFamily: "SemiBold",
    fontSize: 14,
    color: C.text,
    marginTop: 5,
  },
  privacyCard: {
    flexDirection: "row",
    gap: 13,
    backgroundColor: C.white,
    borderRadius: 15,
    padding: 17,
    marginTop: 20,
    borderWidth: 1,
    borderColor: C.border,
  },
  privacyTitle: {
    fontFamily: "SemiBold",
    fontSize: 13,
    color: C.text,
  },
  privacyText: {
    fontFamily: "Regular",
    fontSize: 11,
    color: C.muted,
    marginTop: 5,
  },
  signOut: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: "#E8D5D5",
    borderRadius: 12,
    padding: 15,
    marginTop: 25,
  },
  signOutText: {
    fontFamily: "SemiBold",
    color: "#B44D4D",
    fontSize: 14,
  },
  brandHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 25,
  },
  logo: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: C.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    fontFamily: "Bold",
    fontSize: 21,
    color: C.text,
  },
});