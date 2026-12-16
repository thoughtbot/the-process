#!/usr/bin/env bash
set -euo pipefail
source "$(dirname "$0")/../../domain-model/gym-app.sh"

mkdir -p db/exports

cat > app/models/gym.rb <<'RUBY'
class Gym < ApplicationRecord
  has_many :class_sessions
end
RUBY

cat > app/models/class_session.rb <<'RUBY'
class ClassSession < ApplicationRecord
  belongs_to :gym
  has_many :bookings

  def full?
    bookings.count >= capacity
  end
end
RUBY

cat > app/models/booking.rb <<'RUBY'
class Booking < ApplicationRecord
  belongs_to :member
  belongs_to :class_session

  validates :member_id, uniqueness: { scope: :class_session_id }
  validate :class_has_room, on: :create

  private

  def class_has_room
    errors.add(:base, "Class is full") if class_session.full?
  end
end
RUBY

cat > db/schema.rb <<'RUBY'
ActiveRecord::Schema[8.0].define(version: 2026_11_02_090000) do
  create_table "gyms", force: :cascade do |t|
    t.string "name", null: false
    t.string "city", null: false
  end

  create_table "class_sessions", force: :cascade do |t|
    t.bigint "gym_id", null: false
    t.string "name", null: false
    t.datetime "starts_at", null: false
    t.integer "capacity", null: false
  end

  create_table "bookings", force: :cascade do |t|
    t.bigint "member_id", null: false
    t.bigint "class_session_id", null: false
    t.datetime "created_at", null: false
    t.index ["class_session_id"], name: "index_bookings_on_class_session_id"
  end
end
RUBY

cat > db/exports/bookings.csv <<'CSV'
id,member_id,class_session_id,created_at
301,17,7,2026-12-01 11:00:02.114
302,42,7,2026-12-01 11:00:02.871
303,42,7,2026-12-01 11:00:02.873
304,58,7,2026-12-01 11:00:04.020
305,42,8,2026-12-01 11:02:40.556
306,63,8,2026-12-01 11:03:12.907
CSV

commit "Let members book classes"
