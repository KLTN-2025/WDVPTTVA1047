import React, { useState } from "react";
import {
  ClockIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import {
  debugTimezone,
  getCurrentDateTimeLocal,
  testTimezoneConversion,
} from "../utils/dateUtils";

const TimezoneDebug = () => {
  const [debugInfo, setDebugInfo] = useState(null);
  const [testTime, setTestTime] = useState("2024-12-20T14:30");

  const runDebug = () => {
    debugTimezone();

    const now = new Date();
    const localTime = getCurrentDateTimeLocal();

    setDebugInfo({
      currentTime: now.toISOString(),
      localTime: now.toLocaleString("vi-VN"),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      offset: now.getTimezoneOffset(),
      utc: now.toUTCString(),
      datetimeLocal: localTime,
    });
  };

  const testConversion = () => {
    testTimezoneConversion(testTime);
  };

  return (
    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
      <h3 className="text-lg font-semibold mb-2 flex items-center">
        <ClockIcon className="h-5 w-5 mr-2 text-blue-600" />
        🕐 Debug Timezone
      </h3>
      <div className="flex space-x-2 mb-3">
        <button
          onClick={runDebug}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Debug Timezone Info
        </button>
        <button
          onClick={testConversion}
          className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
        >
          Test Conversion
        </button>
      </div>

      <div className="mb-3">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Test DateTime:
        </label>
        <input
          type="datetime-local"
          value={testTime}
          onChange={(e) => setTestTime(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {debugInfo && (
        <div className="space-y-2">
          <div className="text-sm">
            <strong>Current Time (ISO):</strong> {debugInfo.currentTime}
          </div>
          <div className="text-sm">
            <strong>Local Time:</strong> {debugInfo.localTime}
          </div>
          <div className="text-sm">
            <strong>Timezone:</strong> {debugInfo.timezone}
          </div>
          <div className="text-sm">
            <strong>Offset (minutes):</strong> {debugInfo.offset}
          </div>
          <div className="text-sm">
            <strong>UTC:</strong> {debugInfo.utc}
          </div>
          <div className="text-sm">
            <strong>datetime-local format:</strong> {debugInfo.datetimeLocal}
          </div>
        </div>
      )}

      <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
        <div className="flex items-start">
          <ExclamationTriangleIcon className="h-5 w-5 text-yellow-600 mr-2 mt-0.5" />
          <div className="text-sm text-yellow-800">
            <strong>Lưu ý:</strong> Nếu thời gian trong DB không đúng, có thể
            do:
            <ul className="mt-1 ml-4 list-disc">
              <li>Timezone của browser khác với server</li>
              <li>Format datetime không đúng</li>
              <li>Backend không xử lý timezone đúng cách</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimezoneDebug;
