import { SemesterMemberTextField } from "./SemesterMemberTextField";

export function ActivityFields() {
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
          />
          <SemesterMemberTextField
            name="secondReview"
            label="2차"
            placeholder="URL을 입력해주세요"
            type="url"
          />
        </div>
      </section>
    </div>
  );
}
