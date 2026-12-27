import { router } from "expo-router";
import { Lock, Mail, User } from "lucide-react-native";
import { useState } from "react";
import { ScrollView, View } from "react-native";

import {
  AuthHeader,
  errorMessage,
  OrDivider,
  useFinishAuth,
} from "@/auth/auth-ui";
import { useAuth } from "@/auth/context";
import {
  Button,
  Screen,
  TextField,
  Typography,
} from "@/design-system/components";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignUp() {
  const { signUp, signInWithGoogle } = useAuth();
  const finishAuth = useFinishAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function submit() {
    setError(null);
    if (!name.trim()) {
      setError("Enter your name.");
      return;
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setBusy(true);
    try {
      const profile = await signUp({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      if (!profile) {
        setNotice("Check your email to verify your account, then log in.");
        return;
      }
      await finishAuth(profile);
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    setError(null);
    setBusy(true);
    try {
      const profile = await signInWithGoogle();
      if (profile) await finishAuth(profile);
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <AuthHeader />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="gap-4 pb-6 pt-4"
      >
        <Typography variant="title">Create account</Typography>

        <TextField
          label="Name"
          icon={User}
          value={name}
          onChangeText={setName}
          autoComplete="name"
          textContentType="name"
          placeholder="Your name"
        />
        <TextField
          label="Email address"
          icon={Mail}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          placeholder="you@example.com"
        />
        <TextField
          label="Password"
          icon={Lock}
          secure
          value={password}
          onChangeText={setPassword}
          autoComplete="new-password"
          textContentType="newPassword"
          placeholder="Password"
          hint="At least 8 characters"
        />

        {error && (
          <Typography variant="caption" className="text-foreground">
            {error}
          </Typography>
        )}
        {notice && <Typography variant="caption">{notice}</Typography>}

        <Button
          label={busy ? "Creating account..." : "Create account"}
          disabled={busy}
          onPress={submit}
        />

        <OrDivider />

        <Button
          label="Continue with Google"
          variant="secondary"
          disabled={busy}
          onPress={google}
        />

        <View className="flex-row items-center justify-center pt-2">
          <Typography variant="caption" className="text-foreground">
            Already a member?{" "}
          </Typography>
          <Typography
            variant="caption"
            accessibilityRole="link"
            onPress={() => router.replace("/log-in")}
            className="font-medium text-primary"
          >
            Log in
          </Typography>
        </View>
      </ScrollView>
    </Screen>
  );
}
