interface InputFieldProps {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  register: any; // fonction register de react-hook-form
  error?: { message?: string }; // simplification du type FieldError
  className?: string;
}

export default function InputField({
  label,
  name,
  type = "text",
  placeholder,
  register,
  error,
  className = "",
}: InputFieldProps) {
  return (
    <div className={`mb-4 ${className}`}>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        {...register(name)}
        className={`w-full px-4 py-3 rounded-xl border ${
          error ? "border-red-500" : "border-gray-300"
        } focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white/80`}
      />
      {error && (
        <p className="text-red-500 text-xs mt-1">{error.message}</p>
      )}
    </div>
  );
}