#!/usr/bin/env bash
set -euo pipefail
export PATH="/opt/homebrew/bin:$PATH"

bash "$(dirname "$0")/../rails-app.sh"

mkdir -p docs/specs

cat > docs/specs/project-members.md <<'MD'
# Project members

Owners can add teammates to a project, up to the project's seat limit.

## Acceptance criteria

- [ ] Given I own a project with seats left, when I add a teammate by email, then they're listed as a member.
- [ ] Given I own a project with no seats left, when I add a teammate, then I'm told the project is full and nobody is added.
MD

git add -A
git commit -q -m "Add SPEC for project members"

git remote add origin git@github.com:acme/tracker.git
git update-ref refs/remotes/origin/main main
git symbolic-ref refs/remotes/origin/HEAD refs/remotes/origin/main

git checkout -q -b project-members

mkdir -p db/migrate

cat > db/migrate/20261202090000_create_memberships.rb <<'RUBY'
class CreateMemberships < ActiveRecord::Migration[7.1]
  def change
    add_column :projects, :seat_limit, :integer, null: false, default: 5

    create_table :memberships do |t|
      t.references :project, null: false, foreign_key: true
      t.references :user, null: false, foreign_key: true
      t.timestamps
    end
  end
end
RUBY

cat > app/models/membership.rb <<'RUBY'
class Membership < ApplicationRecord
  belongs_to :project
  belongs_to :user
end
RUBY

cat > app/models/project.rb <<'RUBY'
class Project < ApplicationRecord
  belongs_to :user
  has_many :memberships, dependent: :destroy
  has_many :members, through: :memberships, source: :user

  validates :name, presence: true

  def add_member(email)
    user = User.find_by(email: email)

    if memberships.count < seat_limit
      memberships.create!(user: user)
    else
      false
    end
  end
end
RUBY

cat > app/controllers/memberships_controller.rb <<'RUBY'
class MembershipsController < ApplicationController
  def create
    project = current_user.projects.find(params[:project_id])

    if project.add_member(params[:email])
      redirect_to project, notice: "Member added."
    else
      redirect_to project, alert: "This project is full."
    end
  end
end
RUBY

cat > config/routes.rb <<'RUBY'
Rails.application.routes.draw do
  resource :session, only: [:new, :create, :destroy]
  resources :projects do
    resources :memberships, only: [:create]
  end
  root "projects#index"
end
RUBY

git add -A
git commit -q -m "Let owners add members up to the seat limit"
