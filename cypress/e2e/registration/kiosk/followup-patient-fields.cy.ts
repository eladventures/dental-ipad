describe('Registration - Kiosk Followup Patient Fields', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/registration/kiosk/followup-patient-fields');
  });

  it('should load the kiosk followup patient fields page', () => {
    cy.url().should('include', '/settings/registration/kiosk/followup-patient-fields');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
