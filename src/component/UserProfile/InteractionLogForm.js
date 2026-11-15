import { useState, useRef, useEffect } from "react";
import { Plus } from "lucide-react";
import { Info } from "lucide-react";
import { IoIosArrowBack } from "react-icons/io";
import { useNavigate, useParams } from "react-router-dom";
import {
  addDoc,
  collection,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  query,
  where,
} from "firebase/firestore";
import { db } from "../firebase";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import CustomButton from "../Buttons/CustomButton";
import errorImg from "../../images/error.png";
import ConfirmationModal from "./ConfirmationModal";
import { emailConfirmation } from "../EmailService";
import { fetchPersonalVisitLogById } from "../VisitLogCardService";
import UpdateVisitLogConfirmationModal from "./UpdateVisitLogConfirmationModal";
import { Timestamp } from "firebase/firestore";
import { areObjectsEqual } from "../../utils/helperFns";
import { fetchUserTypeDetails } from "../EventCardService";
import GeneralInfoForm from "./GeneralInfoForm";
import DynamicSubSection from "../FormBuilder/DynamicSubsection";
import StandaloneHelpRequestSection from "../FormBuilder/StandaloneHelpRequestSection";
import collectionMapping from "../../utils/firestoreCollections";
import ConfirmationModalInteractionLog from "./ConfirmationModalInteractionLog";
import FormValidationModal from "./FormValidationModal";

const interactionLog_collection = collectionMapping.interactionLog;
const helpRequest_collection = collectionMapping.helpRequestsInteractionLog;

export const obj1 = {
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
};

export const obj2 = {
  interactionLogFirstName: "",
  interactionLogDocId: "",
  firstName: "",
  locationLandmark: "",
  timestampOfInteraction: "",
  helpProvidedCategory: [],
  supportDetails: [],
  itemsIncluded: "",
  furtherHelpCategory: [],
  furtherHelpDetails: [],
  needsFurtherHelp: false,
  priority: "",
  requestType: "individual",
  followUpTimestamp: "",
  additionalDetails: "",
  isPublic: true,
  status: "pending",
  lastModifiedTimestamp: null,
  lastActionPerformed: null,
  completedTimestamp: "",
  isCompleted: false,
};

function InteractionLogForm() {
  const navigate = useNavigate();
  const [success, setSuccess] = useState(false);
  const [isPublic, setIsPublic] = useState(false);
  // const [interactions, setInteractions] = useState([1]); //Needed
  const [provideInteractionDetail, setProvideInteractionDetail] = //Needed
    useState("No");
  const [emptyError, setEmptyError] = useState(false);
  const [validationErrors, setValidationErrors] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({
    numberHelpedError: "",
    cityError: "",
    stateError: "",
    checkboxesError: "",
    itemQtyError: "",
    dateError: "",
    timeError: "",
    dateTimeError: "",
    optDescError: "",
    optLandmarkError: "",
    infoShareCheckboxError: "",
    idError: "",
    streetError: "",
    zipError: "",
  });
  const dynamicRef = useRef();
  const standaloneRef = useRef();
  const generalInfoRef = useRef();

  //   const { id } = useParams();

  /* Firebase */

  const handleSubmmit = async () => {
    if (isSaving) return;
    let interactionLogData, helpRequestData;
    let interactionLogDocId = "";
    let interactionLogFirstName = "";
    let helpRequestDocIds = [];
    // console.log("interactionLog_collection:", interactionLog_collection);
    // console.log("helpRequest_collection:", helpRequest_collection);

    try {
      //---- Form Validation Starts -----
      const generalInfoErrors = generalInfoRef.current.validate();
      const generalInfo = generalInfoRef.current.getGeneralInfoData();
      const individualHelpRequests =
        provideInteractionDetail === "Yes"
          ? dynamicRef.current?.getHelpRequestData() || []
          : [];
      const standaloneHelpRequests =
        standaloneRef.current?.getHelpRequestData() || [];
      const requestErrors = [
        ...(provideInteractionDetail === "Yes"
          ? dynamicRef.current?.validate?.() || []
          : []),
        ...(standaloneRef.current?.validate?.() || []),
      ];
      const hasOutreachActivity = Boolean(
        generalInfo.listOfSupportsProvided?.length ||
          generalInfo.supportDetails?.length ||
          generalInfo.numPeopleHelped > 0 ||
          individualHelpRequests.length ||
          standaloneHelpRequests.length,
      );

      const allValidationErrors = [...generalInfoErrors, ...requestErrors];
      if (!hasOutreachActivity) {
        allValidationErrors.push(
          "Outreach details: record support provided, an individual interaction, or a help request.",
        );
      }

      if (allValidationErrors.length > 0) {
        setValidationErrors([...new Set(allValidationErrors)]);
        return;
      }

      const hasGeneralInfo = true;
      interactionLogData = generalInfoRef.current.getGeneralInfoData();
      helpRequestData = [
        ...individualHelpRequests,
        ...standaloneHelpRequests,
      ];

      setEmptyError(false);
      setIsSaving(true);

      //---- Form Validation Ends -----

      // STEP 1: Augment interactionLogData

      if (hasGeneralInfo) {
        // Checking here if user has changed anything at all in GeneralInfoForm Data
        const nativeStartDate =
          interactionLogData.startTimestamp?.toDate?.() ?? new Date();
        const nativeEndDate =
          interactionLogData.endTimestamp?.toDate?.() ?? new Date();
        const nativeDate =
          interactionLogData.interactionDate?.toDate?.() ?? new Date();

        const augmentedInteractionLog = {
          ...interactionLogData,
          outreachId: "",
          lastActionPerformed: null,
          lastModifiedTimestamp: Timestamp.now(),
          isPublic: isPublic,
          helpRequestCount: null,
          startTimestamp: Timestamp.fromDate(nativeStartDate), //nativeStartDate
          endTimestamp: Timestamp.fromDate(nativeEndDate), //nativeEndDate
          interactionDate: Timestamp.fromDate(nativeDate), //nativeDate
        };
        // console.log(
        //   "InteractionLog Data just before send:",
        //   augmentedInteractionLog
        // );
        //Handle if the individual interaction is empty should not throw error.

        // STEP 2: Add to interactionLog collection
        const interactionLogRef = await addDoc(
          collection(db, interactionLog_collection),
          augmentedInteractionLog,
        );

        interactionLogDocId = interactionLogRef.id;
        interactionLogFirstName = augmentedInteractionLog.firstName;
      } else {
        // console.log("Same");
      }

      // STEP 3: Add each helpRequest entry individually

      if (helpRequestData.length > 0) {
        const helpRequestDataWithoutKeys = helpRequestData;
        // console.log("HelpRequestData:", helpRequestData);
        // console.log("HelpRequestDataWihoutKeys:", helpRequestDataWithoutKeys);
        helpRequestDocIds = [];

        const enrichedHelpEntry = helpRequestDataWithoutKeys.map(
          (helpEntry) => ({
            ...helpEntry,
            interactionLogDocId: interactionLogDocId,
            lastModifiedTimestamp: Timestamp.now(),
            timestampOfInteraction:
              helpEntry.timestampOfInteraction == ""
                ? null
                : Timestamp.fromDate(
                    helpEntry.timestampOfInteraction?.toDate?.() ?? new Date(),
                  ),
            followUpTimestamp:
              helpEntry.followUpTimestamp == ""
                ? null
                : Timestamp.fromDate(
                    helpEntry.followUpTimestamp?.toDate?.() ?? new Date(),
                  ),
            interactionLogFirstName: interactionLogFirstName,
            isPublic: isPublic,
          }),
        );

        // console.log(
        //   "HelpReques Data just Before sending it:",
        //   enrichedHelpEntry
        // );
        for (const entry of enrichedHelpEntry) {
          const helpRef = await addDoc(
            collection(db, helpRequest_collection),
            entry,
          );
          helpRequestDocIds.push(helpRef.id);
        }
      }

      if (hasGeneralInfo && helpRequestData.length > 0) {
        // STEP 4: Patch helpRequestDocIds into interactionLog entry
        await updateDoc(
          doc(db, interactionLog_collection, interactionLogDocId),
          {
            helpRequestDocIds: helpRequestDocIds,
            helpRequestCount: helpRequestDocIds.length,
          },
        );
      }

      console.log("✅ Submission complete");
      setSuccess(true);
    } catch (error) {
      console.error("❌ Submission failed:", error);
    } finally {
      setIsSaving(false);
    }
  };
  //use For debugging
  // useEffect(() => {
  //   // console.log("interactionLogData:", interactionLogData);
  //   // console.log("HelpRequest:", helpRequestData);
  //   // console.log("currentUserId", fAuth?.currentUser?.id);
  // }, [interactionLogData, helpRequestData]);

  return (
    <div className="min-h-screen bg-gradient-to-tr from-[#E4EEEA] from-10% via-[#E4EEEA] via-60% to-[#EAEEB5] to-90%">
      <div className="relative flex flex-col items-center px-4 py-24 md:py-32">
        <div className="w-full max-w-5xl rounded-3xl bg-[#F8F9F0] text-black shadow-sm">
          <div className="px-5 py-8 md:px-16 md:py-12">
            {/*  */}
            <button
              type="button"
              className="mb-6 flex items-center gap-1 text-sm font-semibold text-neutral-700 hover:text-[#5F36D6]"
              onClick={() => {
                navigate("/profile");
              }}
            >
              <IoIosArrowBack className="h-5 w-5" />
              Return to profile
            </button>
            {/*  */}
            <div className="flex flex-col gap-8">
              <div>
                <div className="text-4xl font-medium leading-tight text-neutral-800 md:text-5xl">
                  Thanks for helping out!
                </div>
                <p className="mt-4 max-w-3xl text-sm leading-6 text-gray-600">
                  A quick log helps us understand community needs and improve
                  future outreach. Share only the details you remember.
                </p>
              </div>

              <GeneralInfoForm ref={generalInfoRef} />

              <fieldset className="rounded-2xl border border-dashed border-violet-300 bg-violet-50/40 p-4 md:p-5">
                    <legend className="px-1 text-sm font-semibold text-neutral-800">
                      Add details about the people you supported?
                    </legend>
                    <p className="mt-1 text-xs text-gray-500">
                      Optional. Add one entry for each person when you have more
                      context to share.
                    </p>
                    <div className="mt-4 flex gap-5">
                      {["Yes", "No"].map((value) => (
                        <label
                          key={value}
                          className="flex cursor-pointer items-center gap-2 text-sm font-medium text-zinc-700"
                        >
                          <input
                            type="radio"
                            name="genericQuestion"
                            value={value}
                            className="accent-[#5F36D6]"
                            checked={provideInteractionDetail === value}
                            onChange={(e) =>
                              setProvideInteractionDetail(e.target.value)
                            }
                          />
                          {value}
                        </label>
                      ))}
                    </div>
              </fieldset>

                  {/* Dynamic Form Section Here */}
                  {/*Help Requested Form Here*/}
              {provideInteractionDetail === "Yes" && (
                <DynamicSubSection ref={dynamicRef} />
              )}

              <StandaloneHelpRequestSection ref={standaloneRef} />

              <label className="flex items-start gap-3 text-xs leading-5 text-gray-600">
                    <input
                      type="checkbox"
                      id="isPublic"
                      checked={isPublic}
                      onChange={() => setIsPublic((prev) => !prev)}
                      className="mt-1 h-4 w-4 cursor-pointer accent-[#5F36D6]"
                    />
                    <span>
                      I consent to sharing the interaction details and outreach
                      location with the Street Care community. I understand
                      this information may be visible to other users.
                    </span>
              </label>

                {/* Toggle public form end */}
                <div className="justify-start items-start gap-4 inline-flex flex-col">
                  {emptyError && (
                    <div className="text-red-500 text-sm font-medium -mt-5">
                      {typeof emptyError === "string"
                        ? emptyError
                        : "Please add outreach details or at least one help request before submitting."}
                    </div>
                  )}
                  <div className="justify-start items-start gap-4 flex">
                    <CustomButton
                      label="Submit interaction log"
                      name="buttondefault"
                      onClick={handleSubmmit}
                      disable={isSaving ? "true" : "false"}
                    />
                  </div>
                </div>
                {/*  */}
                {success && <ConfirmationModalInteractionLog isOpen={true} />}
                {validationErrors.length > 0 && (
                  <FormValidationModal
                    errors={validationErrors}
                    onClose={() => setValidationErrors([])}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
  );
}

export default InteractionLogForm;
