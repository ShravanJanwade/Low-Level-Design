package ruleengine.model;

/** What happens to an expense claim: paid at once, checked by a person, or turned down. */
public enum Decision {
    APPROVE,
    REVIEW,
    REJECT
}
