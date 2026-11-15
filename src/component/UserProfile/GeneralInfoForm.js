import {
  useState,
  useEffect,
  useRef,
  useImperativeHandle,
  forwardRef,
} from "react";
import SupportProvidedTable from "../FormBuilder/SupportProvidedTable";
import TextInput from "../Inputs/TextInput";
import InlineWrapper from "../Inputs/InlineWrapper";
import InputLabel from "../Inputs/InputLabel";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import { renderTimeViewClock } from "@mui/x-date-pickers/timeViewRenderers";
import dayjs from "dayjs";
import AddressAutofill from "../FormBuilder/AddressAutofill";
import { areObjectsEqual } from "../../utils/helperFns";
import { obj1 } from "./InteractionLogForm";
import { useUserContext } from "../../context/Usercontext";

const GeneralInfoForm = forwardRef(({ onUpdate = () => {} }, ref) => {
  const sxTheme = {
    backgroundColor: "white",
    "& .MuiOutlinedInput-root": {
      borderRadius: "8px",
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

  const { user } = useUserContext();
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [generalInfoData, setGeneralInfoData] = useState({
    userId: "",
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    startTimestamp: "",
    endTimestamp: "",
    interactionDate: "",
    addr1: "",
    addr2: "",
    city: "",
    state: "",
    zipcode: "",
    country: "USA",
    listOfSupportsProvided: [],
    supportDetails: [],
    numPeopleHelped: 0,
    numPeopleJoined: 0,
    carePackagesDistributed: 0,
    carePackageContents: null,
    helpRequestCount: 0,
    helpRequestDocIds: [],
    isPublic: true,
    status: "pending",
    lastModifiedTimestamp: null,
    lastActionPerformed: null,
  });

  const mergeDateTime = (startTime, endTime, interactionDate) => {
    interactionDate = interactionDate || dayjs();
    if (!startTime || !endTime) return;

    const date = dayjs(interactionDate); // ensure it's a Day.js object

    const mergedDateStartTime = date
      .hour(dayjs(startTime, "hh:mm A").hour())
      .minute(dayjs(startTime, "hh:mm A").minute())
      .second(0);

    const mergedDateEndTime = date
      .hour(dayjs(endTime, "hh:mm A").hour())
      .minute(dayjs(endTime, "hh:mm A").minute())
      .second(0);

    // console.log(mergedDateEndTime, mergedDateStartTime);
    setGeneralInfoData((prev) => ({
      ...prev,
      startTimestamp: mergedDateStartTime,
      endTimestamp: mergedDateEndTime,
    }));
  };

  const handleAddressChange = (addressData) => {
    setGeneralInfoData((prev) => ({
      ...prev,
      ...addressData,
    }));
  };

  const getFieldErrors = (data = generalInfoData) => {
    const nextErrors = {};
    if (!data.interactionDate) nextErrors.interactionDate = "Select the outreach date.";
    if (!startTime) nextErrors.startTime = "Select a start time.";
    if (!endTime) nextErrors.endTime = "Select an end time.";
    ["addr1", "city", "state", "zipcode"].forEach((field) => {
      if (!data[field]?.trim()) {
        nextErrors[field] = "Complete this location field.";
      }
    });
    return nextErrors;
  };

  const handleFieldBlur = (field) => {
    const errors = getFieldErrors();
    setFieldErrors((current) => ({
      ...current,
      [field]: errors[field] || "",
    }));
  };

  useImperativeHandle(ref, () => {
    return {
      checkIsEmpty() {
        return areObjectsEqual(generalInfoData, obj1);
      },
      getGeneralInfoData() {
        return generalInfoData;
      },
      validate() {
        const nextErrors = getFieldErrors();
        setFieldErrors(nextErrors);
        return Object.values(nextErrors);
      },
    };
  }, [generalInfoData, startTime, endTime, getFieldErrors]);

  useEffect(() => {
    if (!user) return;

    const nameParts = user.displayName?.trim().split(/\s+/) || [];
    const phoneDigits = user.phoneNumber?.replace(/\D/g, "").slice(-10);
    const profileDefaults = {};

    if (user.email) profileDefaults.email = user.email;
    if (nameParts[0]) profileDefaults.firstName = nameParts[0];
    if (nameParts.length > 1) {
      profileDefaults.lastName = nameParts.slice(1).join(" ");
    }
    if (phoneDigits) profileDefaults.phoneNumber = phoneDigits;

    if (Object.keys(profileDefaults).length > 0) {
      setGeneralInfoData((prev) => ({
        ...prev,
        ...Object.keys(profileDefaults).reduce(
          (defaults, field) =>
            prev[field] ? defaults : { ...defaults, [field]: profileDefaults[field] },
          {},
        ),
      }));
    }
    // console.log("userDetails from useUserContext():", user);
  }, [user]);
  // useEffect(() => {
  //   // onUpdate(generalInfoData); Comment this out since we dont need to raise data state at each keystroke
  // }, [generalInfoData]);

  return (
    <>
      <div className="w-full space-y-4 border-t border-gray-200 pt-6">
        <h2 className="text-xl font-semibold text-neutral-800 font-bricolage">
          Outreach details
        </h2>
        <p className="mt-1 mb-5 text-sm text-gray-500">
          Add a few details about the people you supported and when it happened.
        </p>
      <InlineWrapper>
        <TextInput
          type="full-single-text-input"
          label="First Name"
          placeholder="John"
          onChange={(e) => {
            setGeneralInfoData((prev) => ({
              ...prev,
              firstName: e.target.value,
            }));
          }}
          value={generalInfoData.firstName}
        />

        <TextInput
          type="full-single-text-input"
          label="Last Name"
          placeholder="Doe"
          onChange={(e) => {
            setGeneralInfoData((prev) => ({
              ...prev,
              lastName: e.target.value,
            }));
          }}
          value={generalInfoData.lastName}
        />
      </InlineWrapper>

      <InlineWrapper>
        <TextInput
          type="full-single-text-input"
          label="Email"
          placeholder="johndoe@example.com"
          onChange={(e) => {
            setGeneralInfoData((prev) => ({ ...prev, email: e.target.value }));
          }}
          value={generalInfoData.email || ""}
        />

        <TextInput
          type="full-single-text-input"
          label="Phone Number"
          placeholder="+1(123)-123-1234"
          onChange={(e) => {
            const value = e.target.value;
            if (value.length <= 10 && /^\d*$/.test(value)) {
              //Only allow nums and less than 10 digits
              setGeneralInfoData((prev) => ({ ...prev, phoneNumber: value }));
            }
          }}
          value={generalInfoData.phoneNumber}
        />
      </InlineWrapper>

      <InlineWrapper>
        <InputLabel
          label="Date"
          requiredLabel
          error={fieldErrors.interactionDate}
          onBlur={() => handleFieldBlur("interactionDate")}
        >
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              value={generalInfoData.interactionDate}
              onChange={(newValue) => {
                setGeneralInfoData((prev) => ({
                  ...prev,
                  interactionDate: newValue,
                }));
                mergeDateTime(
                  startTime,
                  endTime,
                  generalInfoData.interactionDate,
                );
              }}
              maxDate={dayjs()}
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
      </InlineWrapper>

      <InlineWrapper>
        <InputLabel
          label="Start Time"
          requiredLabel
          error={fieldErrors.startTime}
          onBlur={() => handleFieldBlur("startTime")}
        >
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <TimePicker
              label="Select Time"
              value={
                startTime
                  ? dayjs(startTime, "hh:mm A") //Converts dayjs object to string value
                  : null
              }
              onChange={(newValue) => {
                const formatted = newValue?.format("hh:mm:A");
                setStartTime(formatted);
                mergeDateTime(
                  formatted,
                  endTime,
                  generalInfoData.interactionDate,
                );
              }}
              variant="desktop"
              views={["hours", "minutes"]}
              minTime={dayjs().hour(9).minute(0)} // ⏰ Earliest selectable time: 9:00 AM
              maxTime={dayjs().hour(19).minute(0)} // ⏰ Latest selectable time: 7:00 PM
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
          label="End Time"
          requiredLabel
          error={fieldErrors.endTime}
          onBlur={() => handleFieldBlur("endTime")}
        >
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <TimePicker
              label="Select Time"
              value={
                endTime
                  ? dayjs(endTime, "hh:mm A") //Converts dayjs object to string value
                  : null
              }
              onChange={(newValue) => {
                const formatted = newValue?.format("hh:mm:A");
                setEndTime(formatted);
                mergeDateTime(
                  startTime,
                  formatted,
                  generalInfoData.interactionDate,
                );
              }}
              variant="desktop"
              views={["hours", "minutes"]}
              minTime={dayjs().hour(9).minute(0)} // ⏰ Earliest selectable time: 9:00 AM
              maxTime={dayjs().hour(19).minute(0)} // ⏰ Latest selectable time: 7:00 PM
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

      <div className="self-stretch h-fit flex flex-col justify-center items-start gap-4 border-t border-gray-200 pt-6 space-y-4">
        <InputLabel
          label="Where did this happen?"
          className="self-stretch text-neutral-800 text-xl font-semibold font-bricolage leading-7"
        />
        <AddressAutofill
          onAddressChange={handleAddressChange}
          requiredFields={["addr1", "city", "state", "zipcode"]}
          errors={fieldErrors}
          onFieldBlur={handleFieldBlur}
        />
      </div>

      <TextInput
        type="full-single-text-input"
        label="How many people joined you?"
        placeholder="e.g. 1"
        onChange={(e) => {
          const value = e.target.value;
          if (value.length <= 10 && /^\d*$/.test(value)) {
            setGeneralInfoData((prev) => ({
              ...prev,
              numPeopleJoined: Number(value),
            }));
          }
        }}
        value={generalInfoData.numPeopleJoined}
      />

      <div className="self-stretch h-fit flex flex-col justify-center items-start gap-4 border-t border-gray-200 pt-6 space-y-4">
        <InputLabel
          label="What support did you provide?"
          className="self-stretch text-neutral-800 text-xl font-semibold font-bricolage leading-7"
        />

        <SupportProvidedTable
          details={generalInfoData.supportDetails}
          placeholders={{
            itemsGiven: "Enter quantity",
            itemsIncluded: "e.g. water, blankets, hygiene kits",
          }}
          onUpdate={({
            details,
            categories,
            totalPeopleHelped,
            totalItemsGiven,
            itemsIncludedSummary,
          }) => {
            setGeneralInfoData((prev) => ({
              ...prev,
              listOfSupportsProvided: categories,
              supportDetails: details,
              numPeopleHelped: totalPeopleHelped,
              carePackagesDistributed: totalItemsGiven,
              carePackageContents: itemsIncludedSummary || null,
            }));
          }}
        />
      </div>
    </>
  );
});

export default GeneralInfoForm;
