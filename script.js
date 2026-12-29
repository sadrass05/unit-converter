// 1. 抓出页面上的下拉框和三个分区
const unitTypeSelect = document.getElementById("unit_type");

const sections = {
length: document.getElementById("length_section"),
weight: document.getElementById("weight_section"),
temperature: document.getElementById("temperature_section")
};

// 2. 监听下拉框的 change 事件（每次用户换选项时触发）
unitTypeSelect.addEventListener("change", () => {
const selectedType = unitTypeSelect.value;

// 先把 3 个分区全部加上 hidden 类（藏起来）
Object.values(sections).forEach((section) => {
section.classList.add("hidden");
});

// 再把当前选中类型对应的那个分区移除 hidden 类（显示出来）
sections[selectedType].classList.remove("hidden");
});

const lengthFactors = {
    millimeter: 0.001,
    meter: 1,
    inch: 0.0254,
    centimeter: 0.01,
    kilometer: 1000,
    foot: 0.3048,
    yard: 0.9144,
    mile: 1609.344
};

const weightFactors = {
    gram: 1,
    kilogram: 1000,
    milligram: 0.001,
    ounce: 28.349523125,
    pound: 453.59237
};


// 1. 通用倍率换算函数（修掉原来写在最外层报错的两行）
const convertByFactor = (inputValue, fromUnit, toUnit, factors) => {
    if (fromUnit === toUnit) return inputValue;
    const valueInBase = inputValue * factors[fromUnit];
    return valueInBase / factors[toUnit];
};

// 2. 温度换算函数（补上同单位直接返回）
const temperatureConvert = (value, fromUnit, toUnit) => {
    if (fromUnit === toUnit) return value;
    let result;
    if (fromUnit === "celsius") {
        result = toUnit === "fahrenheit" ? (value * 9 / 5) + 32 : value + 273.15;
    } else if (fromUnit === "fahrenheit") {
        result = toUnit === "celsius" ? (value - 32) * 5 / 9 : (value - 32) * 5 / 9 + 273.15;
    } else if (fromUnit === "kelvin") {
        result = toUnit === "celsius" ? value - 273.15 : (value - 273.15) * 9 / 5 + 32;
    }
    return result;
};

// 3. 结果格式化：避免极小值（如 0.1 mm → mile）被 toFixed(6) 抹成 0
const formatResult = (num) => {
  if (num === 0) return 0; // 同时把 JS 里可能出现的 -0 变成 0
    if (Math.abs(num) < 0.0001) return Number(num.toPrecision(4));
    return Number(num.toFixed(6));
};

// 4. 物理边界校验函数（合法返回 null，不合法返回报错文案）
const validateNonNegative = (value) =>
    value < 0 ? "Value cannot be negative." : null;

const validateTemperature = (value, unit) => {
    const minByUnit = {
    celsius: -273.15,
    fahrenheit: -459.67,
    kelvin: 0
    };
    if (value < minByUnit[unit]) {
    return `Value cannot be below absolute zero (${minByUnit[unit]} ${unit}).`;
    }
    return null;
};

// 5. 封装绑定函数（新增 validateFn、error 样式切换、按回车直接换算）
const bindConverter = ({ buttonId, inputId, fromId, toId, resultId, convertFn, validateFn }) => {
    const button = document.getElementById(buttonId);
    const input = document.getElementById(inputId);
    const fromSelect = document.getElementById(fromId);
    const toSelect = document.getElementById(toId);
    const resultEl = document.getElementById(resultId);

    const handleConvert = () => {
        const rawValue = input.value.trim();
        const numericValue = Number(rawValue);

    if (rawValue === "" || Number.isNaN(numericValue)) {
        resultEl.textContent = "Please enter a valid number.";
        resultEl.classList.add("error");
        return;
    }

    const fromUnit = fromSelect.value;
    const toUnit = toSelect.value;

    if (validateFn) {
        const errorMsg = validateFn(numericValue, fromUnit);
        if (errorMsg) {
            resultEl.textContent = errorMsg;
            resultEl.classList.add("error");
            return;
        }
    }

    const converted = convertFn(numericValue, fromUnit, toUnit);
    const formatted = formatResult(converted);

    resultEl.classList.remove("error");
    resultEl.textContent = `${numericValue} ${fromUnit} = ${formatted} ${toUnit}`;
    };

    button.addEventListener("click", handleConvert);
    input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
        handleConvert();
        }
    });
};

// 6. 给三个分区绑定逻辑与各自校验规则
bindConverter({
    buttonId: "length_convert",
    inputId: "length_value",
    fromId: "length_unit",
    toId: "target_length_unit",
    resultId: "length_result",
    convertFn: (val, from, to) => convertByFactor(val, from, to, lengthFactors),
    validateFn: validateNonNegative
});

bindConverter({
    buttonId: "weight_convert",
    inputId: "weight_value",
    fromId: "weight_unit",
    toId: "target_weight_unit",
    resultId: "weight_result",
    convertFn: (val, from, to) => convertByFactor(val, from, to, weightFactors),
    validateFn: validateNonNegative
});

bindConverter({
    buttonId: "temperature_convert",
    inputId: "temperature_value",
    fromId: "temperature_unit",
    toId: "target_temperature_unit",
    resultId: "temperature_result",
    convertFn: temperatureConvert,
    validateFn: validateTemperature
});