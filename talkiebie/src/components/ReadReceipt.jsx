import React from 'react';

const ReadReceipt = () => {
    const [readReceipts, setReadReceipts] = React.useState("disabled");

    const options = [
        {
            value: "enabled",
            label: "Enabled",
            description: "Let others know when you have read their messages."
        },
        {
            value: "disabled",
            label: "Disabled",
            description: "Others won't see read receipts when you read their messages."
        }
    ];

    return (
        <div
            style={{
                width: "100%",
                minHeight: "100%",
                background: "#0f0f0f",
                color: "#f5f5f5",
                boxSizing: "border-box"
            }}
        >
            <div
                style={{
                    padding: "18px 20px",
                    borderBottom: "1px solid #292929",
                    fontSize: "12px",
                    color: "#a7a7a7",
                    lineHeight: "1.5",
                    height: "62px",
                    minHeight: "62px"
                }}
            >
                Choose whether to share read receipts with other users.
            </div>

            <div style={{ padding: "12px", borderBottom: "1px solid #292929", }}>
                {options.map((option) => {
                    const selected = readReceipts === option.value;

                    return (
                        <label
                            key={option.value}
                            htmlFor={`read-receipts-${option.value}`}
                            style={{
                                display: "flex",
                                alignItems: "flex-start",
                                gap: "14px",
                                padding: "18px 16px",
                                marginBottom: "8px",
                                borderRadius: "10px",
                                border: 'none',
                                background: selected
                                    ? "rgba(0, 145, 234, .06)"
                                    : "#171717",
                                cursor: "pointer",
                                transition: "background 0.2s ease, border-color 0.2s ease",
                                boxSizing: "border-box"
                            }}
                        >
                            <input
                                type="radio"
                                id={`read-receipts-${option.value}`}
                                name="readReceipts"
                                value={option.value}
                                checked={selected}
                                onChange={() => setReadReceipts(option.value)}
                                style={{
                                    appearance: "none",
                                    WebkitAppearance: "none",
                                    width: "18px",
                                    height: "18px",
                                    minWidth: "18px",
                                    margin: "2px 0 0",
                                    borderRadius: "50%",
                                    border: selected
                                        ? "2px solid #4c80ff"
                                        : "2px solid #777",
                                    background: selected
                                        ? "radial-gradient(circle, #4c80ff 0 4px, transparent 4.5px)"
                                        : "transparent",
                                    cursor: "pointer",
                                    boxSizing: "border-box"
                                }}
                            />

                            <div style={{ flex: 1 }}>
                                <div
                                    style={{
                                        fontSize: "15px",
                                        fontWeight: 600,
                                        marginBottom: "6px",
                                        color: "#f5f5f5"
                                    }}
                                >
                                    {option.label}
                                </div>

                                <div
                                    style={{
                                        fontSize: "13px",
                                        lineHeight: "1.5",
                                        color: "#999"
                                    }}
                                >
                                    {option.description}
                                </div>
                            </div>

                            {selected && (
                                <span
                                    style={{
                                        color: "#4c80ff",
                                        fontSize: "13px",
                                        fontWeight: 600,
                                        paddingTop: "2px"
                                    }}
                                >
                                    Selected
                                </span>
                            )}
                        </label>
                    );
                })}
            </div>
            <div align={'right'} style={{ padding: "12px" }}><button style={{ padding: "10px 15px 10px 15px", color: "white", background: "#306ab3", borderRadius: "10px ", fontSize: "15px" }} type='submit' >Save</button></div>
        </div>
    );
};

export default ReadReceipt;