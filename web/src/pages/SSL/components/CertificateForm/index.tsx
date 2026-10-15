/*
 * Licensed to the Apache Software Foundation (ASF) under one or more
 * contributor license agreements.  See the NOTICE file distributed with
 * this work for additional information regarding copyright ownership.
 * The ASF licenses this file to You under the Apache License, Version 2.0
 * (the "License"); you may not use this file except in compliance with
 * the License.  You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import { Form, Input, Switch, Tag } from 'antd';
import type { FormInstance } from 'antd/lib/form';
import React, { useState } from 'react';
import { useIntl } from 'umi';

type CertificateFormProps = {
  mode: 'EDIT' | 'VIEW';
  form: FormInstance;
};

const normalizeSnis = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value
      .map((item) => String(item).trim())
      .filter((item) => item.length > 0);
  }

  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }

  return [];
};

const CertificateForm: React.FC<CertificateFormProps> = ({ mode, form }) => {
  const { formatMessage } = useIntl();
  const [enablemTLS, setEnablemTLS] = useState<boolean>(form.getFieldValue('enablemTLS') || false);

  const renderSNI = () => {
    if (mode === 'VIEW') {
      const rawManual = form.getFieldValue('manual_snis_values');
      const rawSnis = form.getFieldValue('snis');
      const displaySnis = normalizeSnis(rawSnis);
      const manualSnis = normalizeSnis(rawManual);
      const mergedSnis = displaySnis.length > 0 ? displaySnis : manualSnis;

      return (
        <Form.Item label="SNI">
          {mergedSnis.map((item: string) => (
            <Tag color="geekblue" key={item}>
              {item}
            </Tag>
          ))}
        </Form.Item>
      );
    }
    return null;
  };

  const renderExpireTime = () => {
    if (mode === 'VIEW') {
      return (
        <Form.Item
          label={formatMessage({ id: 'page.ssl.form.itemLabel.expireTime' })}
          name="expireTime"
          rules={[{ required: true, message: 'ExpireTime' }]}
        >
          <Input disabled={mode === 'VIEW'} />
        </Form.Item>
      );
    }
    return null;
  };

  return (
    <Form form={form} layout="horizontal" initialValues={form?.getFieldsValue()}>
      {renderSNI()}
      <Form.Item
        label={formatMessage({ id: 'page.ssl.form.itemLabel.cert' })}
        name="cert"
        rules={[
          {
            required: true,
            message: `${formatMessage({ id: 'component.global.pleaseCheck' })}${formatMessage({
              id: 'page.ssl.form.itemLabel.cert',
            })}`,
          },
          {
            min: 128,
            message: formatMessage({ id: 'page.ssl.form.itemRuleMessage.certValueLength' }),
          },
        ]}
      >
        <Input.TextArea
          rows={6}
          disabled={mode !== 'EDIT'}
          placeholder={formatMessage({ id: 'component.ssl.fields.cert.required' })}
        />
      </Form.Item>
      <Form.Item
        label={formatMessage({ id: 'page.ssl.form.itemLabel.privateKey' })}
        name="key"
        rules={[
          {
            required: true,
            message: `${formatMessage({ id: 'component.global.pleaseCheck' })}${formatMessage({
              id: 'page.ssl.form.itemLabel.privateKey',
            })}`,
          },
          {
            min: 128,
            message: formatMessage({ id: 'page.ssl.form.itemRuleMessage.privateKeyLength' }),
          },
        ]}
      >
        <Input.TextArea
          rows={6}
          disabled={mode !== 'EDIT'}
          placeholder={formatMessage({ id: 'component.ssl.fields.key.required' })}
        />
      </Form.Item>

      <Form.Item label="启用mTLS" name="enablemTLS">
        <Switch
          checked={enablemTLS}
          onChange={(checked) => setEnablemTLS(checked)}
        />
      </Form.Item>
      {enablemTLS && (
        <>
          <Form.Item
            label="mTLS"
            name="mtls"
            rules={[
              {
                required: enablemTLS,
                message: "请输入需要启用mTLS的域名",
              },
            ]}
          >
            <Input
              name="mtls"
              placeholder="输入需要启用mTLS的域名"
            // onChange={(e) => form.setFieldsValue({ mtls: e.target.value })}
            />
          </Form.Item>

          <Form.Item
            label={formatMessage({ id: 'page.ssl.form.itemLabel.caCert' })}
            name="ca"
            rules={[
              {
                required: enablemTLS,
                message: `${formatMessage({ id: 'component.global.pleaseCheck' })}${formatMessage({
                  id: 'page.ssl.form.itemLabel.caCert',
                })}`,
              },
              {
                min: 128,
                message: formatMessage({ id: 'page.ssl.form.itemRuleMessage.caCertLength' }),
              },
            ]}
          >
            <Input.TextArea
              rows={6}
              disabled={mode !== 'EDIT'}
              placeholder={formatMessage({ id: 'component.ssl.fields.ca.required' })}
            />
          </Form.Item>
        </>
      )}

      {renderExpireTime()}
    </Form>
  );
};

export default CertificateForm;
