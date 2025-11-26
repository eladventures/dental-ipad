describe('Registration - Kiosk Configuration', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/registration/kiosk/configuration');
  });

  it('should load the kiosk configuration page', () => {
    cy.url().should('include', '/settings/registration/kiosk/configuration');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
