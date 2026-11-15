import { useState, useEffect } from "react";
import SupportProvidedTable from "./SupportProvidedTable";
import TextInput from "../Inputs/TextInput";
import InlineWrapper from "../Inputs/InlineWrapper";
import InputLabel from "../Inputs/InputLabel";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import { renderTimeViewClock } from "@mui/x-date-pickers/timeViewRenderers";
import dayjs from "dayjs";

const sxTheme = {
  backgroundColor: "white",
  "& .MuiOutlinedInput-root": {
    "& .MuiOutlinedInput-notchedOutline": {
      borderColor: "#e5e7eb", // base border
    },
    "&:hover .MuiOutlinedInput-notchedOutline": {
      borderColor: "#e5e7eb !important", // disables hover highlight
    },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: "black !important", // force black on focus
    },
    "&.Mui-focused": {
      color: "black", // optional: input text color on focus
    },
  },
};

const StaticSubsection = ({ index, interaction, onUpdate, handleRemove }) => {
  const [selectedDate, setSelectedDate] = useState(null); //For FollowUp Date
  const [selectedTime, setSelectedTime] = useState(null); //For Followup Time
  const [interactionData, setInteractionData] = useState({
    interactionLogFirstName:
      interaction.formData?.interactionLogFirstName || "",
    interactionLogDocId: interaction.formData?.interactionLogDocId || "",
    firstName: interaction.formData?.firstName || "",
    locationLandmark: interaction.formData?.locationLandmark || "",
    timestampOfInteraction: interaction.formData?.timestampOfInteraction || "",
    helpProvidedCategory: interaction.formData?.helpProvidedCategory || [],
    supportDetails: interaction.formData?.supportDetails || [],
    itemsIncluded: interaction.formData?.itemsIncluded || "",
    furtherHelpCategory: interaction.formData?.furtherHelpCategory || [],
    furtherHelpDetails: interaction.formData?.furtherHelpDetails || [],
    needsFurtherHelp: interaction.formData?.needsFurtherHelp ?? false,
    priority: interaction.formData?.priority || "",
    requestType: interaction.formData?.requestType || "individual",
    followUpTimestamp: interaction.formData?.followUpTimestamp || "",
    additionalDetails: interaction.formData?.additionalDetails || "",
    isPublic: interaction.formData?.isPublic ?? true,
    status: interaction.formData?.status || "pending",
    lastModifiedTimestamp: interaction.formData?.lastModifiedTimestamp ?? null,
    lastActionPerformed: interaction.formData?.lastActionPerformed ?? null,
    completedTimestamp: interaction.formData?.completedTimestamp || "",
    isCompleted: interaction.formData?.isCompleted ?? false,
  }); // Centrailized State for easier and manageable state upliftment
  const handleDateTimeMerge = (selectedDate, selectedTime) => {
    // // merges the FollowUp Date and FollowUp Time
    if (!selectedDate || !selectedTime) return;
    const merged = selectedDate
      .hour(selectedTime.hour())
      .minute(selectedTime.minute())
      .second(selectedTime.second());
    setInteractionData((prev) => ({
      ...prev,
      followUpTimestamp: dayjs(merged, "YYYY-MM-DD hh:mm:A"),
    }));
  };
  useEffect(() => {
    // console.log(`Date:`, selectedDate);
    // console.log(`Time:`, selectedTime);
    // console.log(`InteractionData ${interaction} Updated:`, interactionData);
    onUpdate({
      id: interaction.id,
      formData: interactionData,
      errors: interaction.errors,
    }); //This Function uplifts the data from this component to its parent component essentially making all Individual Interactions Data available to a single obj like key:value pairs.
    //e.g. {1:{firstName:John,dateOfInteraction:xyz},2:{firstName:Adam,dateOfInteraction:abc}}
  }, [interactionData]);

  return (
    <div className="w-full rounded-2xl border border-violet-100 bg-white p-4 md:p-6 shadow-sm">
      <div className="w-full flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
        <div className="text-neutral-800 text-lg md:text-xl font-semibold font-bricolage leading-7">
          Individual Interaction {index + 1}
        </div>
        {index !== 0 && (
          <button
            type="button"
            className="bg-red-100 text-red-700 text-sm font-medium px-3 py-1 rounded transition duration-150 ease-in-out hover:bg-red-600 hover:text-white"
            onClick={() => {
              handleRemove(interaction.id);
            }}
          >
            Remove
          </button>
        )}
      </div>

      <div className="space-y-5">
        <TextInput
          type="full-single-text-input"
          label="First name or identifier"
          placeholder="Optional"
          value={interactionData.firstName}
          onChange={(e) =>
            setInteractionData((prev) => ({
              ...prev,
              firstName: e.target.value,
            }))
          }
        />

        <InputLabel label="Approximate time of interaction">
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <TimePicker
              label="Select Time"
              value={
                interactionData.timestampOfInteraction
                  ? dayjs(interactionData.timestampOfInteraction, "hh:mm A")
                  : null
              }
              onChange={(newValue) =>
                setInteractionData((prev) => ({
                  ...prev,
                  timestampOfInteraction: newValue?.format("hh:mm:A") || "",
                }))
              }
              variant="desktop"
              views={["hours", "minutes"]}
              viewRenderers={{
                hours: renderTimeViewClock,
                minutes: renderTimeViewClock,
                seconds: renderTimeViewClock,
              }}
              slotProps={{
                textField: {
                  fullWidth: true,
                  required: false,
                  placeholder: "hh:mm",
                  label: "",
                  InputLabelProps: { shrink: false },
                  sx: sxTheme,
                },
              }}
            />
          </LocalizationProvider>
        </InputLabel>

        <InputLabel
          label="What support did you provide?"
          className="self-stretch text-neutral-800 text-base font-semibold font-bricolage leading-7"
        />

        <SupportProvidedTable
          details={interactionData.supportDetails}
          idPrefix={`individual-support-${interaction.id}`}
          showPeopleHelped={false}
          headers={{
            category: "Support provided",
            items: "Items given",
            included: "Items included",
          }}
          placeholders={{
            itemsGiven: "Enter quantity",
            itemsIncluded: "e.g. water, blankets, hygiene kits",
          }}
          onUpdate={({
            details,
            categories,
            itemsIncludedSummary,
          }) => {
            setInteractionData((prev) => ({
              ...prev,
              helpProvidedCategory: categories,
              supportDetails: details,
              itemsIncluded: itemsIncludedSummary,
            }));
          }}
        />
      </div>

      <fieldset className="mt-6 border-t border-gray-200 pt-5">
        <legend className="text-sm font-semibold text-neutral-800">
          Does this person need further help?
        </legend>
        <div className="mt-3 flex gap-5">
          {[true, false].map((value) => (
            <label
              key={String(value)}
              className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer"
            >
              <input
                type="radio"
                name={`needs-further-help-${interaction.id}`}
                value={String(value)}
                checked={interactionData.needsFurtherHelp === value}
                onChange={() =>
                  setInteractionData((prev) => ({
                    ...prev,
                    needsFurtherHelp: value,
                  }))
                }
                className="accent-[#5F36D6]"
              />
              {value ? "Yes" : "No"}
            </label>
          ))}
        </div>
      </fieldset>

      {interactionData.needsFurtherHelp && (
        <div className="mt-5 rounded-xl border border-violet-200 bg-violet-50/40 p-4 md:p-5 space-y-5">
          <div>
            <h3 className="text-base font-semibold text-neutral-800">
              Help request details
            </h3>
            <p className="mt-1 text-xs font-medium text-gray-700">
              Support needed*
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Select the support categories that best describe this request.
            </p>
          </div>

          <SupportProvidedTable
            details={interactionData.furtherHelpDetails}
            idPrefix={`individual-help-${interaction.id}`}
            showPeopleHelped={false}
            headers={{
              category: "Support needed",
              items: "Items needed",
              included: "Items requested",
            }}
            placeholders={{
              itemsGiven: "Enter quantity needed",
              itemsIncluded: "e.g. tent, groceries, housing referral",
            }}
            onUpdate={({ details, categories }) => {
              setInteractionData((prev) => ({
                ...prev,
                furtherHelpCategory: categories,
                furtherHelpDetails: details,
              }));
            }}
          />

          <div>
            <InputLabel label="Priority" requiredLabel />
            <div className="flex flex-wrap gap-3">
              {[
                ["low", "Low"],
                ["high", "High"],
                ["urgent", "Urgent"],
              ].map(([value, label]) => (
                <label
                  key={value}
                  className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-3 text-sm ${
                    interactionData.priority === value
                      ? "border-violet-500 bg-violet-50 text-violet-900"
                      : "border-gray-200 text-gray-700"
                  }`}
                >
                  <input
                    type="radio"
                    name={`individual-priority-${interaction.id}`}
                    value={value}
                    checked={interactionData.priority === value}
                    onChange={() =>
                      setInteractionData((prev) => ({
                        ...prev,
                        priority: value,
                      }))
                    }
                    className="accent-[#5F36D6]"
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>

          <TextInput
            type="full-single-text-input"
            label="Landmark (optional)"
            placeholder="Near the library entrance"
            value={interactionData.locationLandmark}
            onChange={(e) =>
              setInteractionData((prev) => ({
                ...prev,
                locationLandmark: e.target.value,
              }))
            }
          />

          <TextInput
            type="textarea"
            label="Additional details (optional)"
            placeholder="Any observations, concerns, or relevant details..."
            maxLength={300}
            value={interactionData.additionalDetails}
            onChange={(e) =>
              setInteractionData((prev) => ({
                ...prev,
                additionalDetails: e.target.value,
              }))
            }
          />

          <InlineWrapper>
            <InputLabel label="Follow up by (optional)">
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  value={selectedDate}
                  onChange={(newValue) => {
                    setSelectedDate(newValue);
                    handleDateTimeMerge(newValue, selectedTime);
                  }}
                  minDate={dayjs().startOf("day")}
                  slotProps={{
                    textField: {
                      required: false,
                      fullWidth: true,
                      variant: "outlined",
                      sx: sxTheme,
                    },
                  }}
                />
              </LocalizationProvider>
            </InputLabel>

            <InputLabel label="Time (optional)">
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <TimePicker
                  label="Select Time"
                  value={selectedTime}
                  onChange={(newValue) => {
                    setSelectedTime(newValue);
                    handleDateTimeMerge(selectedDate, newValue);
                  }}
                  variant="desktop"
                  views={["hours", "minutes"]}
                  minTime={dayjs().hour(9).minute(0)}
                  maxTime={dayjs().hour(19).minute(0)}
                  viewRenderers={{
                    hours: renderTimeViewClock,
                    minutes: renderTimeViewClock,
                    seconds: renderTimeViewClock,
                  }}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      required: false,
                      placeholder: "hh:mm",
                      label: "",
                      InputLabelProps: { shrink: false },
                      sx: sxTheme,
                    },
                  }}
                />
              </LocalizationProvider>
            </InputLabel>
          </InlineWrapper>
        </div>
      )}
    </div>
  );
};

export default StaticSubsection;
