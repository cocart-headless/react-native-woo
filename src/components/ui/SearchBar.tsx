import { TextInput, type TextInputProps } from 'react-native';

type SearchBarProps = TextInputProps;

export function SearchBar(props: SearchBarProps) {
  return (
    <TextInput
      placeholder="Search products"
      placeholderTextColor="#9CA3AF"
      returnKeyType="search"
      className="rounded-lg border border-gray-300 px-3 py-2.5 text-base"
      {...props}
    />
  );
}
