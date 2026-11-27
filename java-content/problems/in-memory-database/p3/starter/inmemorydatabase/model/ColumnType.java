package inmemorydatabase.model;

/** The type of a column and the Java values it holds: INT holds Integer and TEXT holds String. */
public enum ColumnType {
    INT(Integer.class),
    TEXT(String.class);

    private final Class<?> javaType;

    ColumnType(Class<?> javaType) {
        this.javaType = javaType;
    }

    /** Whether a value can be stored in a column of this type. */
    public boolean accepts(Object value) {
        return javaType.isInstance(value);
    }
}
