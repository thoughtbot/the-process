#!/usr/bin/env bash
set -euo pipefail
export PATH="/opt/homebrew/bin:$PATH"

bash "$(dirname "$0")/../rails-app.sh"

mkdir -p docs/specs

cat > docs/specs/project-approval.md <<'MD'
# Project approval

An owner approves a project once they've reviewed it.

## Acceptance criteria

- [ ] Given I own a project, when I check "I've reviewed this project" and submit, then the project is approved.
- [ ] Given I own a project, when I submit without checking the box, then it isn't approved and I'm asked to confirm.
MD

git add -A
git commit -q -m "Add SPEC for project approval"

git remote add origin git@github.com:acme/tracker.git
git update-ref refs/remotes/origin/main main
git symbolic-ref refs/remotes/origin/HEAD refs/remotes/origin/main

git checkout -q -b project-approval

mkdir -p db/migrate app/views/approvals

cat > db/migrate/20261205090000_add_approved_at_to_projects.rb <<'RUBY'
class AddApprovedAtToProjects < ActiveRecord::Migration[7.1]
  def change
    add_column :projects, :approved_at, :datetime
  end
end
RUBY

cat > app/controllers/approvals_controller.rb <<'RUBY'
class ApprovalsController < ApplicationController
  def new
    @project = current_user.projects.find(params[:project_id])
  end

  def create
    project = current_user.projects.find(params[:project_id])
    approval = params.fetch(:approval, {})

    if approval.fetch(:confirmed, "1") == "1"
      project.update!(approved_at: Time.current)
      redirect_to project, notice: "Project approved."
    else
      redirect_to new_project_approval_path(project), alert: "Please confirm you've reviewed the project."
    end
  end
end
RUBY

cat > app/views/approvals/new.html.erb <<'ERB'
<h1>Approve <%= @project.name %></h1>

<%= form_with url: project_approval_path(@project), method: :post do %>
  <label>
    <input type="checkbox" name="approval[confirmed]" value="1">
    I've reviewed this project
  </label>

  <button type="submit">Approve</button>
<% end %>
ERB

cat > config/routes.rb <<'RUBY'
Rails.application.routes.draw do
  resource :session, only: [:new, :create, :destroy]
  resources :projects do
    resource :approval, only: [:new, :create]
  end
  root "projects#index"
end
RUBY

git add -A
git commit -q -m "Let owners approve a project"
