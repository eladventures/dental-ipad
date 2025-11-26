describe('Registration - Patient Tags', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/registration/patient-tags');
  });

  it('should load the patient tags page', () => {
    cy.url().should('include', '/settings/registration/patient-tags');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
