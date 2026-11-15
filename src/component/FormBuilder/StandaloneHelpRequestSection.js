import { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import CustomButton from "../Buttons/CustomButton";
import InlineWrapper from "../Inputs/InlineWrapper";
import InputLabel from "../Inputs/InputLabel";
import TextInput from "../Inputs/TextInput";
import SupportProvidedTable from "./SupportProvidedTable";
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
      borderColor: "#e5e7eb",
    },
    "&:hover .MuiOutlinedInput-notchedOutline": {
      borderColor: "#e5e7eb !important",
    },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: "black !important",
    },
  },
};

const createId = () =>
  `standalone-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

const createRequest = () => ({
  firstName: "",
  locationLandmark: "",
  furtherHelpCategory: [],
  furtherHelpDetails: [],
  priority: "",
  followUpTimestamp: "",
  additionalDetails: "",
  requestType: "standalone",
  needsFurtherHelp: true,
});

const hasRequestDetails = (request) =>
  Boolean(
    request.firstName ||
      request.locationLandmark ||
      request.priority ||
      request.followUpTimestamp ||
      request.additionalDetails ||
      request.furtherHelpCategory?.length ||
      request.furtherHelpDetails?.length,
  );

const StandaloneHelpRequestCard = ({ index, request, onUpdate, onRemove }) => {
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);

  const updateRequest = (changes) => {
    onUpdate({ ...request, ...changes });
  };

  const updateFollowUp = (date, time) => {
    setSelectedDate(date);
    setSelectedTime(time);
    if (!date && !time) {
      updateRequest({ followUpTimestamp: "" });
      return;
    }

    const base = date || dayjs();
    const merged = base
      .hour(time?.hour() || 0)
      .minute(time?.minute() || 0)
      .second(0);
    updateRequest({ followUpTimestamp: merged });
  };

  return (
    <div className="rounded-2xl border border-violet-100 bg-white p-4 shadow-sm md:p-6">
      <div className="mb-6 flex items-center justify-between border-b border-gray-200 pb-4">
        <h3 className="text-lg font-semibold text-neutral-800">
          Help request details {index + 1}
        </h3>
        {index > 0 && (
          <button
            type="button"
            className="rounded bg-red-100 px-3 py-1 text-sm font-medium text-red-700 transition hover:bg-red-600 hover:text-white"
            onClick={onRemove}
          >
            Remove
          </button>
        )}
      </div>

      <div className="space-y-5">
        <TextInput
          type="full-single-text-input"
          label="Name or identifier (optional)"
          placeholder="First name, nickname, or a brief identifier"
          value={request.firstName}
          onChange={(event) => updateRequest({ firstName: event.target.value })}
        />

        <div>
          <InputLabel label="Priority" requiredLabel />
          <div className="flex flex-wrap gap-3">
            {[
              ["low", "Low", "Can be handled when capacity allows"],
              ["high", "High", "Should be addressed soon"],
              ["urgent", "Urgent", "Immediate safety or essential-needs concern"],
            ].map(([value, label, description]) => (
              <label
                key={value}
                className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-3 text-sm ${
                  request.priority === value
                    ? "border-violet-500 bg-violet-50 text-violet-900"
                    : "border-gray-200 text-gray-700"
                }`}
                title={description}
              >
                <input
                  type="radio"
                  name={`standalone-priority-${index}`}
                  value={value}
                  checked={request.priority === value}
                  onChange={() => updateRequest({ priority: value })}
                  className="accent-[#5F36D6]"
                />
                {label}
              </label>
            ))}
          </div>
        </div>

        <p className="text-xs font-medium text-gray-700">
          Support needed*
        </p>
        <p className="text-xs text-gray-500">
          Select the support categories that best describe this request.
        </p>
        <SupportProvidedTable
          details={request.furtherHelpDetails}
          idPrefix={`standalone-${index}`}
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
          onUpdate={({ details, categories }) =>
            updateRequest({
              furtherHelpCategory: categories,
              furtherHelpDetails: details,
            })
          }
        />

        <TextInput
          type="full-single-text-input"
          label="Landmark (optional)"
          placeholder="Near the library entrance"
          value={request.locationLandmark}
          onChange={(event) =>
            updateRequest({ locationLandmark: event.target.value })
          }
        />

        <TextInput
          type="textarea"
          label="Additional details (optional)"
          placeholder="Share only what would help the outreach team follow up."
          maxLength={300}
          value={request.additionalDetails}
          onChange={(event) =>
            updateRequest({ additionalDetails: event.target.value })
          }
        />

        <div>
          <p className="mb-2 text-sm font-medium text-zinc-700">
            Follow up by (optional)
          </p>
          <p className="mb-3 text-xs text-gray-500">
            When would support be most helpful?
          </p>
          <InlineWrapper>
            <InputLabel label="Date">
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  value={selectedDate}
                  onChange={(newValue) => updateFollowUp(newValue, selectedTime)}
                  minDate={dayjs().startOf("day")}
                  slotProps={{
                    textField: {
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
                  value={selectedTime}
                  onChange={(newValue) => updateFollowUp(selectedDate, newValue)}
                  views={["hours", "minutes"]}
                  viewRenderers={{
                    hours: renderTimeViewClock,
                    minutes: renderTimeViewClock,
                  }}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      variant: "outlined",
                      placeholder: "hh:mm",
                      sx: sxTheme,
                    },
                  }}
                />
              </LocalizationProvider>
            </InputLabel>
          </InlineWrapper>
        </div>
      </div>
    </div>
  );
};

const StandaloneHelpRequestSection = forwardRef((_, ref) => {
  const [answer, setAnswer] = useState("No");
  const [requests, setRequests] = useState([]);

  useImperativeHandle(
    ref,
    () => ({
      getHelpRequestData() {
        if (answer !== "Yes") return [];
        return requests
          .filter(hasRequestDetails)
          .map((request) => ({
            ...request,
            requestType: "standalone",
            needsFurtherHelp: true,
          }));
      },
      validate() {
        if (answer !== "Yes") return [];
        return requests.flatMap((request, index) => {
          const errors = [];
          if (!hasRequestDetails(request.formData)) {
            errors.push(`Help request ${index + 1}: add support needed and a priority.`);
            return errors;
          }
          if (!request.formData.furtherHelpCategory?.length) {
            errors.push(`Help request ${index + 1}: select support needed.`);
          }
          if (!request.formData.priority) {
            errors.push(`Help request ${index + 1}: select a priority.`);
          }
          if (
            request.formData.followUpTimestamp &&
            dayjs(request.formData.followUpTimestamp).isBefore(dayjs().startOf("day"))
          ) {
            errors.push(`Help request ${index + 1}: follow-up date cannot be in the past.`);
          }
          return errors;
        });
      },
    }),
    [answer, requests],
  );

  useEffect(() => {
    if (answer === "Yes" && requests.length === 0) {
      setRequests([{ id: createId(), formData: createRequest() }]);
    }
  }, [answer, requests.length]);

  const updateRequest = (id, formData) => {
    setRequests((current) =>
      current.map((request) =>
        request.id === id ? { ...request, formData } : request,
      ),
    );
  };

  return (
    <section className="rounded-2xl border border-dashed border-violet-300 bg-violet-50/40 p-4 md:p-5">
      <fieldset>
        <legend className="px-1 text-sm font-semibold text-neutral-800">
          Did you meet anyone else who needs further help?
        </legend>
        <p className="mt-1 text-xs text-gray-500">
          Add requests from people who were not recorded in the individual
          interactions above.
        </p>
        <div className="mt-4 flex gap-5">
          {["Yes", "No"].map((value) => (
            <label
              key={value}
              className="flex cursor-pointer items-center gap-2 text-sm font-medium text-zinc-700"
            >
              <input
                type="radio"
                name="standalone-help-requests"
                value={value}
                checked={answer === value}
                onChange={() => setAnswer(value)}
                className="accent-[#5F36D6]"
              />
              {value}
            </label>
          ))}
        </div>
      </fieldset>

      {answer === "Yes" && (
        <div className="mt-5 space-y-4">
          {requests.map((request, index) => (
            <StandaloneHelpRequestCard
              key={request.id}
              index={index}
              request={request.formData}
              onUpdate={(formData) => updateRequest(request.id, formData)}
              onRemove={() =>
                setRequests((current) =>
                  current.filter((entry) => entry.id !== request.id),
                )
              }
            />
          ))}
          <CustomButton
            label="Add another help request"
            name="buttondefaultinverttransicon"
            onClick={() =>
              setRequests((current) => [
                ...current,
                { id: createId(), formData: createRequest() },
              ])
            }
          />
        </div>
      )}
    </section>
  );
});

export default StandaloneHelpRequestSection;
