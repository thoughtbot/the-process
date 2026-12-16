#!/usr/bin/env bash
set -euo pipefail
export PATH="/opt/homebrew/bin:$PATH"

bash "$(dirname "$0")/../rails-app.sh"

mkdir -p docs/specs

cat > docs/specs/project-due-dates.md <<'MD'
# Project due dates

Projects can have a due date, so owners can see which ones are coming up.

## Acceptance criteria

- [ ] Given I'm editing a project, when I set a due date and save, then the project page shows that date.
- [ ] Given a project with no due date, when I view it, then no due date is shown.
MD

git add -A
git commit -q -m "Add SPEC for project due dates"

git remote add origin git@github.com:acme/tracker.git
git update-ref refs/remotes/origin/main main
git symbolic-ref refs/remotes/origin/HEAD refs/remotes/origin/main

git checkout -q -b project-due-dates

mkdir -p db/migrate

cat > db/migrate/20261201100000_add_due_on_to_projects.rb <<'RUBY'
class AddDueOnToProjects < ActiveRecord::Migration[7.1]
  def change
    add_column :projects, :due_on, :date
  end
end
RUBY

cat > app/models/project.rb <<'RUBY'
class Project < ApplicationRecord
  belongs_to :user

  validates :name, presence: true

  def days_until_due
    (due_on - Date.current).to_i
  end

  def overdue?
    days_until_due.negative?
  end
end
RUBY

cat > app/views/projects/show.html.erb <<'ERB'
<h1><%= @project.name %></h1>

<p><%= @project.description %></p>

<% if @project.due_on %>
  <p>Due <%= @project.due_on %></p>
<% end %>

<%= link_to "Edit", edit_project_path(@project) %>
<%= button_to "Delete", @project, method: :delete %>
ERB

sed -i.bak 's/permit(:name, :description)/permit(:name, :description, :due_on)/' app/controllers/projects_controller.rb
rm -f app/controllers/projects_controller.rb.bak

git add -A
git commit -q -m "Let owners set a due date on a project"
