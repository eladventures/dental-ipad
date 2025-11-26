describe('Registration - Kiosk New Patient Fields', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/registration/kiosk/new-patient-fields');
  });

  it('should load the kiosk new patient fields page', () => {
    cy.url().should('include', '/settings/registration/kiosk/new-patient-fields');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
