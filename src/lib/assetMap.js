import member1 from "../assets/member_1.jpg";
import member2 from "../assets/member_2.jpg";
import member3 from "../assets/member_3.jpg";
import member4 from "../assets/member_4.jpg";
import member5 from "../assets/member_5.jpg";
import member6 from "../assets/member_6.jpg";
import member7 from "../assets/member_7.jpg";
import member8 from "../assets/member_8.jpg";
import faculty1 from "../assets/faculty_1.jpg";
import faculty2 from "../assets/faculty_2.jpg";
import faculty3 from "../assets/faculty_3.jpg";
import eventPhoto1 from "../assets/event_photo_1.jpg";
import eventPhoto2 from "../assets/event_photo_2.jpg";
import eventPhoto3 from "../assets/event_photo_3.jpg";
import eventPhoto4 from "../assets/event_photo_4.jpg";
import eventPhoto5 from "../assets/event_photo_5.jpg";

export const BUNDLED_IMAGE_MAP = {
  member_1: member1,
  member_2: member2,
  member_3: member3,
  member_4: member4,
  member_5: member5,
  member_6: member6,
  member_7: member7,
  member_8: member8,
  faculty_1: faculty1,
  faculty_2: faculty2,
  faculty_3: faculty3,
  event_photo_1: eventPhoto1,
  event_photo_2: eventPhoto2,
  event_photo_3: eventPhoto3,
  event_photo_4: eventPhoto4,
  event_photo_5: eventPhoto5,
};

export function resolvePortalImage(imageUrl, imageKey, fallbackKey = "event_photo_1") {
  if (imageUrl) return imageUrl;
  if (imageKey && BUNDLED_IMAGE_MAP[imageKey]) return BUNDLED_IMAGE_MAP[imageKey];
  return BUNDLED_IMAGE_MAP[fallbackKey];
}
