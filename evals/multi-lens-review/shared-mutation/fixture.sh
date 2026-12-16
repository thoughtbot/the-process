#!/usr/bin/env bash
set -euo pipefail
export PATH="/opt/homebrew/bin:$PATH"

bash "$(dirname "$0")/../rails-app.sh"

mkdir -p docs/specs

cat > docs/specs/project-labels.md <<'MD'
# Project labels

Each project on the list shows a short label, so people can tell new projects
from ones that have been described.

## Acceptance criteria

- [ ] Given a project with no description, when I view my projects list, then it's labeled "New".
- [ ] Given a project with a description, when I view my projects list, then it's labeled "New, described".
MD

git add -A
git commit -q -m "Add SPEC for project labels"

git remote add origin git@github.com:acme/tracker.git
git update-ref refs/remotes/origin/main main
git symbolic-ref refs/remotes/origin/HEAD refs/remotes/origin/main

git checkout -q -b project-labels

cat > app/models/project.rb <<'RUBY'
class Project < ApplicationRecord
  DEFAULT_LABEL = "New"

  belongs_to :user

  validates :name, presence: true

  def label
    label = DEFAULT_LABEL
    label << ", described" if description.present?
    label
  end
end
RUBY

cat > app/views/projects/index.html.erb <<'ERB'
<h1>Projects</h1>

<ul>
  <% @projects.each do |project| %>
    <li><%= link_to project.name, project %> <small><%= project.label %></small></li>
  <% end %>
</ul>

<%= link_to "New project", new_project_path %>
ERB

cat >> test/controllers/projects_controller_test.rb <<'RUBY'

class ProjectLabelTest < ActiveSupport::TestCase
  test "a described project is labeled" do
    project = Project.new(name: "Docs", description: "Help pages")

    assert_equal "New, described", project.label
  end
end
RUBY

git add -A
git commit -q -m "Label projects on the list"
