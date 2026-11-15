import CustomButton from "../Buttons/CustomButton";

const FormValidationModal = ({ errors, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 px-4">
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="form-validation-title"
      className="w-full max-w-lg rounded-2xl bg-[#F8F9F0] p-6 shadow-xl md:p-8"
    >
      <h2
        id="form-validation-title"
        className="text-2xl font-semibold text-neutral-800"
      >
        Please verify your form
      </h2>
      <p className="mt-2 text-sm text-gray-600">
        Complete the following required information before submitting.
      </p>
      <ul className="mt-5 list-disc space-y-2 pl-5 text-sm text-red-700">
        {errors.map((error) => (
          <li key={error}>{error}</li>
        ))}
      </ul>
      <div className="mt-6">
        <CustomButton
          label="Review form"
          name="buttondefault"
          onClick={onClose}
        />
      </div>
    </div>
  </div>
);

export default FormValidationModal;
