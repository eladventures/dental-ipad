describe('Registration - Kiosk Privacy Notice', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/registration/kiosk/privacy-notice');
  });

  it('should load the kiosk privacy notice page', () => {
    cy.url().should('include', '/settings/registration/kiosk/privacy-notice');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
