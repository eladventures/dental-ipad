describe('EMR - Forms', () => {
  describe('Form Templates', () => {
    beforeEach(() => {
      cy.login();
      cy.visit('/settings/emr/form-templates');
    });

    it('should load the form templates page', () => {
      cy.url().should('include', '/settings/emr/form-templates');
      cy.contains('404').should('not.exist');
      cy.contains("Looks like this page doesn't exist!").should('not.exist');
    });
  });

  describe('Forms Configuration', () => {
    beforeEach(() => {
      cy.login();
      cy.visit('/settings/emr/forms-configuration');
    });

    it('should load the forms configuration page', () => {
      cy.url().should('include', '/settings/emr/forms-configuration');
      cy.contains('404').should('not.exist');
      cy.contains("Looks like this page doesn't exist!").should('not.exist');
    });
  });
});
