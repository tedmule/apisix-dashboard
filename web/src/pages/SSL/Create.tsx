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
import { PageHeaderWrapper } from '@ant-design/pro-layout';
import { Card, Form, Steps } from 'antd';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import { history, useIntl } from 'umi';

import ActionBar from '@/components/ActionBar';
import Step1 from '@/pages/SSL/components/Step1';
import Step2 from '@/pages/SSL/components/Step2';
import { create, fetchOne, update, verifyKeyPaire } from '@/pages/SSL/service';
import styles from '@/pages/SSL/style.less';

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

const getFormSnis = (form: any) => {
  const manual = form.getFieldValue('manual_snis_values');
  const manualSnis = normalizeSnis(manual);
  if (manualSnis.length > 0) {
    return manualSnis;
  }

  return normalizeSnis(form.getFieldValue('snis'));
};

const Page: React.FC = (props) => {
  const [step, setStep] = useState(1);
  const [form] = Form.useForm();
  const { id } = (props as any).match.params;
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (!id) {
      return;
    }

    fetchOne(id).then(({ data }) => {
      const snis = Array.isArray(data.snis) ? data.snis : [];
      const mtlsSnis = data.client && Array.isArray(data.snis) ? data.snis : snis;
      const ca = data.client?.ca || data.ca || '';
      const keys = Array.isArray(data.keys) ? data.keys : [];
      const privateKey =
        (typeof data.key === 'string' && data.key) ||
        (typeof data.private_key === 'string' && data.private_key) ||
        (typeof data.privateKey === 'string' && data.privateKey) ||
        keys[0] ||
        '';

      form.setFieldsValue({
        ...data,
        key: privateKey,
        ca,
        enablemTLS: Boolean(data.client && ca),
        mtls: mtlsSnis.join(', '),
        ssl_protocols: Array.isArray(data.ssl_protocols) ? data.ssl_protocols : [],
        manual_snis_values: snis.join(', '),
        snis,
      });
    });
  }, [form, id]);

  const onValidateForm = () => {
    let keyPaire = { cert: '', key: '' };
    form
      .validateFields()
      .then((value) => {
        keyPaire = { cert: value.cert, key: value.key };
        return verifyKeyPaire(value.cert, value.key);
      })
      .then(({ data }) => {
        const currentSnis = getFormSnis(form);
        const nextSnis = currentSnis.length > 0 ? currentSnis : normalizeSnis(data.snis);
        form.setFieldsValue({
          ...form.getFieldsValue(true),
          ...keyPaire,
          manual_snis_values: nextSnis.join(', '),
          snis: nextSnis,
          expireTime: moment.unix(Number(data.validity_end)).format('YYYY-MM-DD HH:mm:ss'),
        });
        setStep(2);
      });
  };

  const [submitLoading, setSubmitLoading] = useState(false);

  const submit = () => {
    setSubmitLoading(true);
    const data = form.getFieldsValue(true);
    const sslProtocols = form.getFieldValue('ssl_protocols') || data.ssl_protocols;

    let sslData: any = {
      cert: data.cert!,
      key: data.key!,
    };
    if (Array.isArray(sslProtocols) && sslProtocols.length > 0) {
      sslData.ssl_protocols = sslProtocols;
    }

    const manualSnis = getFormSnis(form);
    const fallbackSnis = normalizeSnis(data.snis);
    const snisArr: string[] = manualSnis.length > 0 ? manualSnis : fallbackSnis;

    if (data.enablemTLS) {
      const mtlsSni = normalizeSnis(data.mtls);
      sslData = {
        ...sslData,
        client: {
          ca: data.ca,
          depth: 3,
        },
        ...(mtlsSni.length > 0 ? { snis: mtlsSni } : {}),
      };
    } else if (snisArr.length > 0) {
      sslData = {
        ...sslData,
        snis: snisArr,
      };
    }

    (id ? update(id, sslData) : create(sslData))
      .then(() => {
        history.replace('/ssl/list');
      })
      .finally(() => {
        setSubmitLoading(false);
      });
  };

  const handleStepChange = (nextStep: number) => {
    switch (nextStep) {
      case 1:
        setStep(nextStep);
        break;
      case 2:
        onValidateForm();
        break;
      case 3:
        submit();
        break;
      default:
        break;
    }
  };

  return (
    <>
      <PageHeaderWrapper
        title={`${(props as any).match.params.id
          ? formatMessage({ id: 'component.global.edit' })
          : formatMessage({ id: 'component.global.create' })
          }${formatMessage({ id: 'menu.ssl' })}`}
      >
        <Card bordered={false}>
          <Steps current={step - 1} className={styles.steps}>
            {[
              formatMessage({ id: 'page.ssl.steps.stepTitle.completeCertInfo' }),
              formatMessage({ id: 'component.global.steps.stepTitle.preview' }),
            ].map((item) => (
              <Steps.Step title={item} key={item} />
            ))}
          </Steps>
          {Boolean(step === 1) && <Step1 form={form} />}
          {Boolean(step === 2) && <Step2 form={form} />}
        </Card>
      </PageHeaderWrapper>
      <ActionBar loading={submitLoading} step={step} lastStep={2} onChange={handleStepChange} />
    </>
  );
};

export default Page;
