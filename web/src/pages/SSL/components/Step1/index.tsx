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
import type { FormInstance } from 'antd/es/form';
import type { UploadFile } from 'antd/lib/upload/interface';
import React, { useState } from 'react';

import CertificateForm from '@/pages/SSL/components/CertificateForm';
import type { UploadType } from '@/pages/SSL/components/CertificateUploader';

type UploadSuccessData = {
  cert?: string;
  key?: string;
  ca?: string;
  publicKeyList?: UploadFile[];
  privateKeyList?: UploadFile[];
  caList?: UploadFile[];
};

type Props = {
  form: FormInstance;
};

const Step: React.FC<Props> = ({ form }) => {
  const [publicKeyList, setPublicKeyList] = useState<UploadFile[]>([]);
  const [privateKeyList, setPrivateKeyList] = useState<UploadFile[]>([]);
  const [caCertList, setCaCertList] = useState<UploadFile[]>([]);

  const onRemove = (type: UploadType) => {
    if (type === 'PUBLIC_KEY') {
      form.setFieldsValue({
        cert: '',
        sni: '',
        expireTime: undefined,
      });
      setPublicKeyList([]);
    } else if (type === 'PRIVATE_KEY') {
      form.setFieldsValue({ key: '' });
      setPrivateKeyList([]);
    } else {
      form.setFieldsValue({ ca: '' });
      setCaCertList([]);
    }
  };

  const handleSuccess = ({
    cert,
    key,
    ca,
    ...rest
  }: UploadSuccessData) => {
    if (cert) {
      setPublicKeyList(rest.publicKeyList || []);
      form.setFieldsValue({ cert });
    } else if (key) {
      form.setFieldsValue({ key });
      setPrivateKeyList(rest.privateKeyList || []);
    } else if (ca) {
      setCaCertList(rest.caList || []);
      form.setFieldsValue({ ca });
    }
  };

  return (
    <CertificateForm
      mode="EDIT"
      form={form}
      publicKeyList={publicKeyList}
      privateKeyList={privateKeyList}
      caCertList={caCertList}
      onUploadSuccess={handleSuccess}
      onUploadRemove={onRemove}
    />
  );
};
export default Step;
