import { MAX_REVIEW_LENGTH } from "./schemas";
import { SemesterMemberTextField } from "./SemesterMemberTextField";

interface ActivityFieldsProps {
  isEditing: boolean;
}

export function ActivityFields({ isEditing }: ActivityFieldsProps) {
  return (
    <div className="flex flex-col gap-16 px-margin-lg py-28">
      <section className="flex flex-col gap-12">
        <h3 className="text-label-md font-label-bold text-object-bold">활동 리뷰 제출 관리</h3>
        <div className="flex flex-col gap-12">
          <SemesterMemberTextField
            name="firstReview"
            label="1차"
            placeholder="URL을 입력해주세요"
            type="url"
            maxLength={MAX_REVIEW_LENGTH}
            readonly={!isEditing}
          />
          <SemesterMemberTextField
            name="secondReview"
            label="2차"
            placeholder="URL을 입력해주세요"
            type="url"
            maxLength={MAX_REVIEW_LENGTH}
            readonly={!isEditing}
          />
        </div>
      </section>
    </div>
  );
}
