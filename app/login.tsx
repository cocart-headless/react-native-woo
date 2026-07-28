import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView, Text } from 'react-native';
import { z } from 'zod';

import { Button } from '../src/components/ui/Button';
import { Input } from '../src/components/ui/Input';
import { useAuth } from '../src/features/shop/auth-provider';

const schema = z.object({
  username: z.string().min(1, 'Enter your email or username'),
  password: z.string().min(1, 'Enter your password'),
});

type FormValues = z.infer<typeof schema>;

export default function LoginScreen() {
  const router = useRouter();
  const { login, error, isLoading } = useAuth();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { username: '', password: '' },
  });

  const onSubmit = async (values: FormValues) => {
    try {
      await login(values.username, values.password);
      router.back();
    } catch {
      // Error state is already surfaced from useAuth().error below.
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      className="flex-1 bg-white"
    >
      <ScrollView contentContainerClassName="flex-1 justify-center gap-4 px-6 py-8">
        <Text className="text-2xl font-semibold text-gray-900">Log in</Text>
        <Controller
          control={control}
          name="username"
          render={({ field }) => (
            <Input
              label="Email or username"
              autoCapitalize="none"
              autoComplete="email"
              value={field.value}
              onChangeText={field.onChange}
              error={errors.username?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field }) => (
            <Input
              label="Password"
              secureTextEntry
              value={field.value}
              onChangeText={field.onChange}
              error={errors.password?.message}
            />
          )}
        />
        {error ? <Text className="text-sm text-red-600">{error}</Text> : null}
        <Button onPress={handleSubmit(onSubmit)} loading={isLoading}>
          Log in
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
