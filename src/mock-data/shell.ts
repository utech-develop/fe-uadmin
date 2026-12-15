/** Sample data for the frame around every page: menu counters, recent activity, the check-in in progress. */
export type MockActivity = {
  id: string;
  kind: "checkin" | "sent" | "alert" | "people" | "ticket";
  title: string;
  meta: string;
};

export const MOCK_BADGES = { notifications: 2, attendance: 2, organizations: 1 };

export const MOCK_LIVE_CHECK_IN = { title: "Văn Miếu – Quốc Tử Giám", present: 71, expected: 84 };

export const MOCK_ACTIVITIES: Record<"org" | "personal", MockActivity[]> = {
  org: [
    {
      id: "a1",
      kind: "checkin",
      title: "Nguyễn Gia Huy đã điểm danh tại Văn Miếu",
      meta: "10:41 · City tour Hà Nội",
    },
    {
      id: "a2",
      kind: "sent",
      title: "Đã gửi “Bạn chưa điểm danh tại Văn Miếu” tới 15 người",
      meta: "10:40 · City tour Hà Nội",
    },
    {
      id: "a3",
      kind: "alert",
      title: "2 người thiếu số CCCD cho chuyến bay",
      meta: "Hôm qua · Đà Lạt 3 ngày 2 đêm",
    },
    {
      id: "a4",
      kind: "people",
      title: "Đã nhập 120 người tham gia từ Excel",
      meta: "18/11 · Hội nghị khách hàng 2026",
    },
  ],
  personal: [
    { id: "p1", kind: "ticket", title: "Đã gửi vé QR tới 14 người tham gia", meta: "Hôm qua · Tam Đảo 2 ngày" },
    { id: "p2", kind: "alert", title: "2 người chưa xếp phòng", meta: "Hôm qua · Tam Đảo 2 ngày" },
  ],
};
