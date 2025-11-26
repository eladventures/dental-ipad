describe('Registration - Patient Fields', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/registration/patient-fields');
  });

  it('should load the patient fields page', () => {
    cy.url().should('include', '/settings/registration/patient-fields');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
