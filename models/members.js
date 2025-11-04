// backend/models/members.js
class Member {
  constructor(name, relation, photo, customFields = []) {
    this.name = name;
    this.relation = relation;
    this.photo = photo;
    this.customFields = customFields;
    this.createdAt = new Date().toISOString();
  }
}
module.exports = Member;
