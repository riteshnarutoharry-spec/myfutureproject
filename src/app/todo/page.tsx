"use client";

import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import {
  AppCalendar,
  AppSelect,
  AppSelection,
  AppSwitch,
  AppTextInput,
  AppUploadFile,
} from "@app/components";
import { useGetTodosQuery } from "./curdTodoApi";
import { useEffect } from "react";

const validationSchema = Yup.object({
  username: Yup.string()
    .min(2, "Username must be at least 2 characters")
    .required("Username is required"),

  bookingDate: Yup.date().required("bookingDate required"),

  switch: Yup.boolean()
    .oneOf([true], "This field must be checked")
    .required("This field is required"),

  levelOne: Yup.object({
    levelTwo: Yup.object({
      levelThreeValue: Yup.string()
        .required("Level Three Value is required")
        .min(3, "Level Three must be at least 3 characters"),
    }),
    levelTwoValue: Yup.string()
      .required("Level Two Value is required")
      .min(2, "Level Two must be at least 2 characters"),
  }),
});

export default function MyForm() {
  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
  } = useForm({
    defaultValues: {
      // switch: false,
      // document: undefined,
      // role: "",
      // bookingDate: undefined,
      // selection: "",
      // username: "",
      // levelOne: {
      //   levelTwo: {
      //     levelThreeValue: "",
      //   },
      //   levelTwoValue: "",
      // },
    },
    resolver: yupResolver(validationSchema),
    mode: "onChange",
  });

  const res = useGetTodosQuery("");

  useEffect(() => {

  }, [res]);

  const onSubmit = () => {

  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-w-md mx-auto mt-10 space-y-4"
    >
      <AppTextInput label="Username" name="username" control={control} />

      <AppTextInput
        label="Level Two Value"
        name="levelOne.levelTwoValue"
        control={control}
      />

      <AppTextInput
        label="Level Three Value"
        name="levelOne.levelTwo.levelThreeValue"
        control={control}
      />

      <AppSelection
        label="Select one"
        name="selection"
        control={control}
        options={[
          { label: "One", value: "one" },
          { label: "Two", value: "two" },
        ]}
      />

      <AppUploadFile
        label="Upload File"
        placeholder="Choose file"
        name="document"
        control={control}
        required
      />

      <AppCalendar
        label="Booking Date"
        name="bookingDate"
        control={control}
        required
      />

      <AppSelect
        label="Select Role"
        name="role"
        control={control}
        options={[
          { label: "Admin", value: "admin" },
          { label: "Editor", value: "editor" },
        ]}
      />

      <AppSwitch
        label="Enable Notifications"
        name="switch"
        control={control}
        required
      />

      <button
        type="submit"
        className={`px-4 py-2 rounded text-white ${
          isValid
            ? "bg-blue-600 hover:bg-blue-700"
            : "bg-gray-400 cursor-not-allowed"
        }`}
        disabled={!isValid || isSubmitting}
      >
        {isSubmitting ? "Submitting..." : "Submit"}
      </button>
    </form>
  );
}
