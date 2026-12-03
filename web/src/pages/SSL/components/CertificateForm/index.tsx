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
import { UploadOutlined } from '@ant-design/icons';
import { Button, Form, Input, Select, Switch, Tag, Upload } from 'antd';
import type { FormInstance } from 'antd/lib/form';
import type { UploadFile } from 'antd/lib/upload/interface';
import React from 'react';
import { useIntl } from 'umi';

import type { UploadType } from '@/pages/SSL/components/CertificateUploader';

type UploadSuccessData = {
  cert?: string;
  key?: string;
  ca?: string;
  publicKeyList?: UploadFile[];
  privateKeyList?: UploadFile[];
  caList?: UploadFile[];
};

type CertificateFormProps = {
  mode: 'EDIT' | 'VIEW';
  form: FormInstance;
  publicKeyList?: UploadFile[];
  privateKeyList?: UploadFile[];
  caCertList?: UploadFile[];
  onUploadSuccess?: (data: UploadSuccessData) => void;
  onUploadRemove?: (type: UploadType) => void;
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

const CertificateForm: React.FC<CertificateFormProps> = ({
  mode,
  form,
  publicKeyList = [],
  privateKeyList = [],
  caCertList = [],
  onUploadSuccess,
  onUploadRemove,
}) => {
  const { formatMessage } = useIntl();

  const genUploadFile = (name = ''): UploadFile =>
    ({
      uid: Math.random().toString(36).slice(2),
      name,
      status: 'done',
      size: 0,
      type: '',
    } as UploadFile);

  const readCertificate = (file: File, type: UploadType) => {
    const reader = new FileReader();
    reader.readAsText(file);
    reader.onload = (event) => {
      const content = (event.currentTarget as FileReader).result as string;
      if (type === 'PUBLIC_KEY') {
        onUploadSuccess?.({
          cert: content,
          publicKeyList: [genUploadFile(file.name)],
        });
      } else if (type === 'PRIVATE_KEY') {
        onUploadSuccess?.({
          key: content,
          privateKeyList: [genUploadFile(file.name)],
        });
      } else {
        onUploadSuccess?.({
          ca: content,
          caList: [genUploadFile(file.name)],
        });
      }
    };
  };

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

  const protocolOptions = [
    { label: 'TLSv1.1', value: 'TLSv1.1' },
    { label: 'TLSv1.2', value: 'TLSv1.2' },
    { label: 'TLSv1.3', value: 'TLSv1.3' },
  ];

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
      {mode === 'EDIT' && (
        <Upload
          fileList={publicKeyList}
          onRemove={() => onUploadRemove?.('PUBLIC_KEY')}
          beforeUpload={(file) => {
            readCertificate(file as File, 'PUBLIC_KEY');
            return false;
          }}
        >
          <Button disabled={publicKeyList.length === 1}>
            <UploadOutlined /> {formatMessage({ id: 'page.ssl.button.uploadCert' })}
          </Button>
        </Upload>
      )}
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
      {mode === 'EDIT' && (
        <Upload
          fileList={privateKeyList}
          onRemove={() => onUploadRemove?.('PRIVATE_KEY')}
          beforeUpload={(file) => {
            readCertificate(file as File, 'PRIVATE_KEY');
            return false;
          }}
        >
          <Button disabled={privateKeyList.length === 1}>
            <UploadOutlined /> {`${formatMessage({ id: 'page.ssl.upload' })}${formatMessage({
              id: 'page.ssl.form.itemLabel.privateKey',
            })}`}
          </Button>
        </Upload>
      )}

      {mode === 'EDIT' && (
        <>
          <Form.Item
            label={formatMessage({ id: 'page.ssl.form.itemLabel.sslProtocols' })}
            name="ssl_protocols"
          >
            <Select
              mode="multiple"
              allowClear
              placeholder={formatMessage({ id: 'page.ssl.select.placeholder.sslProtocols' })}
              options={protocolOptions}
            />
          </Form.Item>

          <Form.Item label={formatMessage({ id: 'page.ssl.form.itemLabel.sni' })} name="manual_snis_values">
            <Input
              value={form.getFieldValue('manual_snis_values') || ''}
              placeholder={formatMessage({ id: 'page.ssl.form.itemPlaceholder.sni' })}
              onChange={(event) => {
                const snis = (event.target.value || '')
                  .split(',')
                  .map((item) => item.trim())
                  .filter((item) => item.length > 0 && !item.includes(' '));
                form.setFieldsValue({
                  manual_snis_values: snis.join(', '),
                  snis,
                });
              }}
            />
          </Form.Item>
        </>
      )}

      <Form.Item label="启用mTLS" name="enablemTLS" valuePropName="checked">
        <Switch />
      </Form.Item>
      <Form.Item
        noStyle
        shouldUpdate={(prevValues, nextValues) => prevValues.enablemTLS !== nextValues.enablemTLS}
      >
        {({ getFieldValue }) => {
          const enablemTLS = Boolean(getFieldValue('enablemTLS'));
          if (!enablemTLS) {
            return null;
          }

          return (
            <>
              <Form.Item
                label="mTLS"
                name="mtls"
                rules={[
                  {
                    required: true,
                    message: '请输入需要启用mTLS的域名',
                  },
                ]}
              >
                <Input name="mtls" placeholder="输入需要启用mTLS的域名" />
              </Form.Item>

              <Form.Item
                label={formatMessage({ id: 'page.ssl.form.itemLabel.caCert' })}
                name="ca"
                rules={[
                  {
                    required: true,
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
              {mode === 'EDIT' && (
                <Upload
                  fileList={caCertList}
                  onRemove={() => onUploadRemove?.('CA_CERTIFICATE')}
                  beforeUpload={(file) => {
                    readCertificate(file as File, 'CA_CERTIFICATE');
                    return false;
                  }}
                >
                  <Button disabled={caCertList.length === 1}>
                    <UploadOutlined /> 上传CA证书
                  </Button>
                </Upload>
              )}
            </>
          );
        }}
      </Form.Item>

      {renderExpireTime()}
    </Form>
  );
};

export default CertificateForm;
