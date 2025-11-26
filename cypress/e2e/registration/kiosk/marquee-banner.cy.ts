describe('Registration - Kiosk Marquee Banner', () => {
  beforeEach(() => {
    cy.login();
    cy.visit('/settings/registration/kiosk/marquee-banner');
  });

  it('should load the kiosk marquee banner page', () => {
    cy.url().should('include', '/settings/registration/kiosk/marquee-banner');
    cy.contains('404').should('not.exist');
    cy.contains("Looks like this page doesn't exist!").should('not.exist');
  });
});
