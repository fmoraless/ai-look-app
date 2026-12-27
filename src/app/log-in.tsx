import { router } from "expo-router";
import { Lock, Mail } from "lucide-react-native";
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

export default function LogIn() {
  const { signIn, signInWithGoogle } = useAuth();
  const finishAuth = useFinishAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setError(null);
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    setBusy(true);
    try {
      const profile = await signIn({ email: email.trim(), password });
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
        <View className="items-center pb-2">
          <Typography variant="title">Welcome back</Typography>
          <Typography variant="subtitle" className="mt-1">
            Log in to Drape
          </Typography>
        </View>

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
          autoComplete="password"
          textContentType="password"
          placeholder="Password"
        />

        {error && (
          <Typography variant="caption" className="text-foreground">
            {error}
          </Typography>
        )}

        <Button
          label={busy ? "Logging in..." : "Log in"}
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
            New here?{" "}
          </Typography>
          <Typography
            variant="caption"
            accessibilityRole="link"
            onPress={() => router.replace("/sign-up")}
            className="font-medium text-primary"
          >
            Sign up
          </Typography>
        </View>
      </ScrollView>
    </Screen>
  );
}
