<template>
  <div class="app-container">
    <div class="add">
      <!-- 上部,自定义表单 -->
      <el-form
        ref="formUpper"
        :model="formUpper"
        label-width="100px"
        class="formUpper"
        :rules="rules"
      >
        <div style="display: flex; width: 100%; height: 205px">
          <el-row style="width: 75%; display: flex; flex-wrap: wrap">
            <el-col :span="8">
              <el-form-item label="姓名" prop="name">
                <el-input v-model="formUpper.name" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="曾用名" prop="oldName">
                <el-input v-model="formUpper.oldName" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="籍贯" prop="nativePlace">
                <el-input v-model="formUpper.nativePlace" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="民族" prop="nation">
                <el-input v-model="formUpper.nation" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="" label-width="80px" prop="onlyFamily">
                <el-checkbox v-model="formUpper.onlyFamily"
                  >独生子女父母光荣证</el-checkbox
                >
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="联系电话" prop="tel">
                <el-input v-model="formUpper.tel" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="性别" prop="gender">
                <el-select
                  v-model="formUpper.gender"
                  placeholder="请选择"
                  clearable
                >
                  <el-option
                    v-for="option in genderSource"
                    :key="option.key"
                    :value="option.value"
                    :label="option.label"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="身份证" prop="idCard">
                <el-input v-model="formUpper.idCard" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="出生年月">
                <el-date-picker
                  v-model="formUpper.birth"
                  type="date"
                  placeholder="选择日期"
                  style="width: 100%"
                  format="yyyy 年 MM 月 dd 日"
                  value-format="yyyy-MM-dd"
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="婚姻状况" prop="marital">
                <el-select
                  v-model="formUpper.marital"
                  placeholder="请选择"
                  clearable
                >
                  <el-option
                    v-for="option in maritalSource"
                    :key="option.key"
                    :value="option.value"
                    :label="option.label"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="文化程度">
                <el-select
                  v-model="formUpper.education"
                  placeholder="请选择"
                  clearable
                >
                  <el-option
                    v-for="option in educationSource"
                    :key="option.key"
                    :value="option.value"
                    :label="option.label"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="政治面貌">
                <el-select
                  v-model="formUpper.politics"
                  placeholder="请选择"
                  clearable
                >
                  <el-option
                    v-for="option in politicsSource"
                    :key="option.key"
                    :value="option.value"
                    :label="option.label"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <div style="width: 25%; padding: 0 30px; box-sizing: border-box">
            <!-- <el-form-item label=""> -->
            <el-upload
              ref="upload"
              v-model="formUpper.picture"
              class="avatar-uploader"
              :action="baseUrl + `/erp/staff/uploadHead`"
              :show-file-list="false"
              :on-success="handleAvatarSuccess"
              auto-upload
              :on-error="uploadError"
              :before-upload="beforeAvatarUpload"
              :limit="1"
              :data="form"
              name="multipartFile"
              :headers="headers"
            >
              <img
                v-if="formUpper.picture"
                style="width: 100%; height: 100%"
                :src="formUpper.picture"
                class="avatar"
              />
              <i v-else class="el-icon-plus avatar-uploader-icon" />
            </el-upload>
            <!-- </el-form-item> -->
          </div>
        </div>
        <el-row>
          <el-col :span="6">
            <el-form-item label="入党/团时间">
              <el-date-picker
                v-model="formUpper.politicsDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="yyyy-MM-dd"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="毕业院校">
              <el-input v-model="formUpper.school" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="专业">
              <el-input v-model="formUpper.professional" />
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item label="毕业时间">
              <el-date-picker
                v-model="formUpper.graduationDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="yyyy-MM-dd"
              />
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item label="残疾种类" prop="disabilityType">
              <el-select
                v-model="formUpper.disabilityType"
                placeholder="请选择"
                clearable
              >
                <el-option
                  v-for="option in disabilityTypeSource"
                  :key="option.key"
                  :value="option.value"
                  :label="option.label"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="残疾等级" prop="disabilityLevel">
              <el-select
                v-model="formUpper.disabilityLevel"
                placeholder="请选择"
                clearable
              >
                <el-option
                  v-for="option in disabilityLevelSource"
                  :key="option.key"
                  :value="option.value"
                  :label="option.label"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="残疾证期限">
              <el-date-picker
                v-model="formUpper.disabilityDeadline"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="yyyy-MM-dd"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="发证日期">
              <el-date-picker
                v-model="formUpper.disabilityOpeningDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="yyyy-MM-dd"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="现居住地">
              <el-input v-model="formUpper.currentAddress" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="户籍地址">
              <el-input v-model="formUpper.nativeAddress" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="紧急联系人">
              <el-input v-model="formUpper.emergencyContact" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="紧急联系电话">
              <el-input v-model="formUpper.emergencyTel" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="公司名称">
              <el-input v-model="formUpper.company" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="所属部门">
              <el-select
                v-model="formUpper.dept"
                placeholder="请选择"
                clearable
                disabled
              >
                <el-option
                  v-for="option in deptList"
                  :key="option.key"
                  :value="option.value"
                  :label="option.label"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="工号">
              <el-input v-model="formUpper.workNo" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="员工代码">
              <el-input v-model="formUpper.staffCode" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="社保类型" prop="socialSecurityType">
              <el-select
                v-model="formUpper.socialSecurityType"
                placeholder="请选择"
                clearable
              >
                <el-option
                  v-for="option in socialSecurityTypeSource"
                  :key="option.key"
                  :value="option.value"
                  :label="option.label"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="参加工作时间">
              <el-date-picker
                v-model="formUpper.workDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="yyyy-MM-dd"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="入职时间" prop="enterDate">
              <el-date-picker
                v-model="formUpper.enterDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="yyyy-MM-dd"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="岗位工种" prop="jobId">
              <el-select
                v-model="formUpper.jobId"
                placeholder="请选择"
                clearable
              >
                <el-option
                  v-for="item in optionses"
                  :key="item.key"
                  :label="item.label"
                  :value="item.key"
                />
              </el-select>
              <!-- <el-input v-model="formUpper.job"></el-input> -->
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="职务">
              <el-input v-model="formUpper.position" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="职称">
              <el-input v-model="formUpper.title" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="退休日期">
              <el-date-picker
                v-model="formUpper.retirementDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="yyyy-MM-dd"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="离职日期">
              <el-date-picker
                v-model="formUpper.departureDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="yyyy-MM-dd"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="离职理由">
              <el-input v-model="formUpper.departureReason" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="合同性质" prop="contractCharacter">
              <el-select
                v-model="formUpper.contractCharacter"
                placeholder="请选择"
                clearable
              >
                <el-option
                  v-for="option in contractCharacterSource"
                  :key="option.key"
                  :value="option.value"
                  :label="option.label"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="合同期限" prop="contractDeadline">
              <el-select
                v-model="formUpper.contractDeadline"
                placeholder="请选择"
                clearable
              >
                <el-option label="无固定期" value="无固定期" />
                <el-option label="有固定期" value="有固定期" />
                <el-option label="临时" value="临时" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="合同签订日期">
              <el-date-picker
                v-model="formUpper.contractBegin"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="yyyy-MM-dd"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="合同到期日期">
              <el-date-picker
                v-model="formUpper.contractOver"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="yyyy-MM-dd"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="参险日期">
              <el-date-picker
                v-model="formUpper.riskDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="yyyy-MM-dd"
              />
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item label="在职状态">
              <el-select
                v-model="formUpper.workingState"
                placeholder="请选择"
                clearable
              >
                <el-option
                  v-for="option in workingStateSource"
                  :key="option.key"
                  :value="option.value"
                  :label="option.label"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item label="独生证到期">
              <el-date-picker
                v-model="formUpper.onlyChildCardDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="yyyy-MM-dd"
              />
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item label="应转正日期">
              <el-date-picker
                v-model="formUpper.conversionDueDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="yyyy-MM-dd"
              />
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item label="实际转正日期">
              <el-date-picker
                v-model="formUpper.conversionActualDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="yyyy-MM-dd"
              />
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item label="试用期限(月)">
              <el-input
                v-model="formUpper.probationPeriod"
                type="number"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item label="工龄">
              <el-input
                v-model="formUpper.workAge"
                type="number"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item label="年龄">
              <el-input
                v-model="formUpper.age"
                type="number"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item label="身份证期限">
              <el-date-picker
                v-model="formUpper.idCardMaturity"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="yyyy-MM-dd"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="技术职称">
              <el-select
                v-model="formUpper.technicalTitles"
                placeholder="请选择"
                clearable
              >
                <el-option
                  v-for="option in technicalTitlesSource"
                  :key="option.key"
                  :value="option.value"
                  :label="option.label"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="出生地">
              <el-input v-model="formUpper.placeOfBirth" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="户口性质">
              <el-select
                v-model="formUpper.accountNature"
                placeholder="请选择"
                clearable
              >
                <el-option
                  v-for="option in accountNatureSource"
                  :key="option.key"
                  :value="option.value"
                  :label="option.label"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="备注">
              <el-input v-model="formUpper.remark" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="岗位分布">
              <el-select
                v-model="formUpper.jobDistribution"
                placeholder="请选择"
                clearable
              >
                <el-option
                  v-for="option in jobDistributionSource"
                  :key="option.key"
                  :value="option.value"
                  :label="option.label"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="档案编号">
              <el-input v-model="formUpper.archivesCode" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <!-- 下部 -->
      <el-tabs v-model="activeName" type="border-card">
        <div
          v-show="tabsData[activeName].configuration[0].layoutType == 'table'"
        >
          <el-button
            style="margin-bottom: 10px"
            type="primary"
            icon="el-icon-plus"
            @click="editTableRow('new')"
            >新增行
          </el-button>
        </div>
        <template v-for="(item, index) in tabsData">
          <el-tab-pane :key="index" :label="item.label" :name="String(index)">
            <AdvancedForm
              :ref="`formTable_info_${index}`"
              :hide-page="true"
              :form-name="`formTable_${index}`"
              :configuration="item.configuration"
              :table-data="item.tableData"
              :table-height="550"
              :min-height="400"
              :loading="loading"
              :delivery-button-show="false"
              @inputChange="inputChange"
              @tableBtnClick="tableBtnClick"
              @cell_change="handleTableChange"
            />
          </el-tab-pane>
        </template>
      </el-tabs>
      <el-divider />

      <div class="buttons">
        <template v-for="(item, index) in add.buttonList">
          <el-button
            v-if="item.status.includes(state)"
            :loading="item.btnLoading"
            :key="index"
            style="margin-top: 5px"
            :type="item.col"
            size="mini"
            @click="handleBtnClick(item.type)"
            >{{ item.text }}</el-button
          >
        </template>
      </div>
    </div>
  </div>
</template>

<script>
import AdvancedForm from "@/components/AdvancedForm";
import * as staffApi from "@/api/staffAndSalary/staff.js";
import bus from "@/utils/bus";
import ColumnConfig from "@/components/ColumnConfig";
import { iframeLocation } from "@/utils/index.js";
import { getToken } from "@/utils/auth";
import { findConfig, getSelectData } from "@/utils/configuration.js";
import { validateIdNo } from "@/utils/validate";

export default {
  name: "StaffAddEditReview",
  components: {
    AdvancedForm
  },
  props: {
    pageType: {
      type: String,
      default: ""
    },
    id: {
      type: String,
      default: ""
    },
    thisrow: {
      type: Object, // 接收的数据以object的形式接收
      default: () => {}
    },
    layerid: {
      type: String,
      default: ""
    }
  },
  data() {
    return {
      deptList: [],
      optionses: [], // 下拉框
      contractSigningDtoList: [],
      learningExperienceDtoList: [],
      skillDtoList: [],
      socialRelationsDtoList: [],
      workExperienceDtoList: [],
      familyDtoList: [],
      currentData: {},
      tableDataModule: [
        {
          relation: "",
          name: "",
          birth: "",
          politics: "",
          tel: "",
          company: "",
          remark: ""
        },
        {
          relation: "",
          name: "",
          birth: "",
          politics: "",
          tel: "",
          company: "",
          remark: ""
        },
        {
          beginDate: "",
          endDate: "",
          school: "",
          professional: "",
          address: "",
          graduation: "",
          remark: ""
        },
        {
          beginDate: "",
          endDate: "",
          company: "",
          dept: "",
          address: "",
          job: "",
          remark: ""
        },
        {
          beginDate: "",
          skillLevel: "",
          endDate: "",
          operator: "",
          remark: "",
          awardingAgency: "",
          certificateCode: ""
        },
        {
          beginDate: "",
          endDate: "",
          job: "",
          remark: ""
        },
        {
          certificateName: "",
          agent: "",
          remark: "",
          gmtEnd: "",
          gmtCreate: ""
        },
        {
          oldDept: "",
          oldPosition: "",
          outTransfer_time: "",
          newDept: "",
          newPosition: "",
          inTransfer_time: "",
          agent: "",
          agentTime: "",
          remark: ""
        }
      ],
      tableDataConfig_0: [],
      activeName: "0",
      tabsData: [
        {
          label: "家庭主要成员",
          configuration: [],
          tableData: {
            content: [],
            totalElements: 0
          }
        },
        {
          label: "国内外社会关系",
          configuration: [],
          tableData: {
            content: [],
            totalElements: 0
          }
        },
        {
          label: "本人学习经历",
          configuration: [],
          tableData: {
            content: [],
            totalElements: 0
          }
        },
        {
          label: "本人工作经历",
          configuration: [],
          tableData: {
            content: [],
            totalElements: 0
          }
        },
        {
          label: "技能奖惩",
          configuration: [],
          tableData: {
            content: [],
            totalElements: 0
          }
        },
        {
          label: "合同签订情况",
          configuration: [],
          tableData: {
            content: [],
            totalElements: 0
          }
        },

        {
          label: "标准工资",
          configuration: [],
          formData: {
            pension: 0,
            illness: 0,
            providentFund: 0,
            annuity: 0,
            housingLoan: 0,
            medicalMoney: 0,
            childrenSEducation: 0,
            housingRent: 0,
            unemploymentBenefits: 0,
            continuingEducation: 0,
            supportParents: 0,
            socialSecurityBase: 0,
            standardSalary: 0
          }
        },
        {
          label: "特殊证书",
          configuration: [],
          tableData: {
            content: [],
            totalElements: 0
          }
        },
        {
          label: "岗位调动",
          configuration: [],
          tableData: {
            content: [],
            totalElements: 0
          }
        }
      ],
      genderSource: [],
      maritalSource: [],
      educationSource: [],
      politicsSource: [],
      disabilityTypeSource: [],
      disabilityLevelSource: [],
      socialSecurityTypeSource: [],
      contractCharacterSource: [],
      contractDeadlineSource: [],
      workingStateSource: [],
      technicalTitlesSource: [],
      accountNatureSource: [],
      jobDistributionSource: [],
      form: {
        type: "",
        resourceId: ""
      },
      state: "SAVED",
      formUpper: {
        label: "",
        name: "",
        oldName: "",
        nativePlace: "",
        picture: "",
        nation: "",
        onlyFamily: "",
        tel: "",
        gender: "",
        idCard: "",
        birth: "",
        marital: "",
        education: "",
        politics: "",
        politicsDate: "",
        school: "",
        professional: "",
        graduationDate: "",
        disabilityType: "",
        disabilityLevel: "",
        disabilityDeadline: "",
        disabilityOpeningDate: "",
        currentAddress: "",
        nativeAddress: "",
        emergencyContact: "",
        emergencyTel: "",
        company: "",
        dept: "",
        workNo: "",
        socialSecurityType: "",
        job: "",
        position: "",
        title: "",
        retirementDate: "",
        departureDate: "",
        departureReason: "",
        contractCharacter: "",
        contractDeadline: "",
        contractBegin: "",
        contractOver: "",
        riskDate: "",
        workingState: "",
        remark: "",
        enterDate: "",
        idCardMaturity: "",
        placeOfBirth: "",
        onlyChildCardDate: "",
        archivesCode: ""
      },
      rules: {
        enterDate: [
          {
            required: true,
            message: "必填项",
            trigger: "blur"
          }
        ],
        name: [
          {
            required: true,
            message: "必填项",
            trigger: "blur"
          }
        ],
        nativePlace: [
          {
            required: true,
            message: "必填项",
            trigger: "blur"
          }
        ],
        nation: [
          {
            required: true,
            message: "必填项",
            trigger: "blur"
          }
        ],
        tel: [
          {
            required: true,
            message: "必填项",
            trigger: "blur"
          },
          {
            pattern: /^1[3-9](\d{9})$/,
            message: "请输入正确的手机号",
            trigger: "change"
          }
        ],
        gender: [
          {
            required: true,
            message: "必填项",
            trigger: "blur"
          }
        ],
        jobId: [
          {
            required: true,
            message: "必填项",
            trigger: "blur"
          }
        ],
        disabilityLevel: [
          {
            required: true,
            message: "必填项",
            trigger: "blur"
          }
        ],
        disabilityType: [
          {
            required: true,
            message: "必填项",
            trigger: "blur"
          }
        ],
        marital: [
          {
            required: true,
            message: "必填项",
            trigger: "blur"
          }
        ],
        socialSecurityType: [
          {
            required: true,
            message: "必填项",
            trigger: "blur"
          }
        ],
        idCard: [
          {
            validator: validateIdNo,
            message: "请输入正确的身份证号码",
            trigger: "change"
          },
          {
            required: true,
            message: "必填项",
            trigger: "blur"
          }
        ]
      },
      add: {
        buttonList: [
          {
            col: "primary",
            type: "save",
            text: "保存",
            status: ["SAVED"],
            btnLoading: false
          }
          // {
          //   col: "warning",
          //   type: "edit_column",
          //   text: "编辑列",
          //   status: ["SAVED", "REVIEWED", "FINISHED", "DELETED"]
          // }
        ],
        buttonData: [],
        configurationUpperBak: [],
        configurationUpper: [],
        buttonShow: false
      },
      tableData: {
        content: []
      },
      addRowTableData: {},
      materialLayerId: null,
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 100,
        visible: true,
        buttonData: [
          {
            type: "text",
            icon: "el-icon-delete",
            handleType: "delete",
            text: "删除"
          }
        ]
      },
      extendParams: {},
      operateObj: {
        createPeople: "",
        gmtCreate: "",
        reviewPeople: "",
        reviewTime: ""
      },
      delList: [],
      loading: false,
      onfigurationArr: [],
      emptyColumn: {
        visible: true
      },
      baseUrl:
        process.env.NODE_ENV === "development"
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL
    };
  },
  computed: {
    headers() {
      return {
        Authorization: getToken(),
        db: sessionStorage.getItem("dbName")
      };
    }
  },
  watch: {
    activeName: {
      handler(val, oldVal) {
        this.initSelectData(this.tabsData[this.activeName].configuration);
      }
    }
  },
  created() {
    // // 初始化数据
    // this.initFormTableData()
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
  },
  mounted() {
    // 初始化数据
    this.initFormTableData();
    this.hanleLayoutData_add();
    this.initSelectData(this.add.configurationUpper);
    this.wageType();
    this.getdeptList();
  },
  methods: {
    getdeptList() {
      staffApi
        .getdeptList()
        .then(res => {
          if (res.success) {
            this.deptList = res.data.content;
            // console.log(this.deptList, 123);
          } else {
            this.$message.error("获取信息失败");
          }
        })
        .catch(() => {});
    },
    wageType() {
      staffApi
        .wageType()
        .then(res => {
          if (res.success) {
            this.optionses = res.data.content;
          } else {
            this.$message.error("获取信息失败");
          }
        })
        .catch(() => {});
    },
    // 下拉选择改变
    formSelectChange(val, item) {
      if (item.fieldName == "deptId") {
        const params = { id: val };
        this.deptSelectChange(val, "id", ["id"]);
      }
    },
    // 查询初始化数据
    async initFormTableData() {
      if (this.pageType === "add") {
        this.formUpper.workNo = this.thisrow.employeeId; // 工号
        this.formUpper.dept = this.thisrow.dept; // 所属部门
        this.formUpper.deptId = this.thisrow.deptId; // 所属部门id
        if (this.thisrow.jobId) {
          this.formUpper.jobId = this.thisrow.jobId; // 所属部门id
        }
        this.$nextTick(() => {
          this.$refs["formTable_info_6"][0].copyFromData(
            this.tabsData[6].formData
          );
        });
      }
      if (this.id) {
        const params = { userId: this.id };
        console.log(params, "33333");
        staffApi
          .getDetail(params)
          .then(res => {
            if (res.success) {
              this.currentData = res.data.content;
              this.tabsData[8].tableData.content = this.currentData.jobTransferDto;
              this.tabsData[7].tableData.content = this.currentData.certificateDto;
              this.tabsData[5].tableData.content = this.currentData.contractSigningDtoList;
              this.tabsData[2].tableData.content = this.currentData.learningExperienceDtoList;
              this.tabsData[4].tableData.content = this.currentData.skillDtoList;
              this.tabsData[1].tableData.content = this.currentData.socialRelationsDtoList;
              this.tabsData[3].tableData.content = this.currentData.workExperienceDtoList;
              this.tabsData[0].tableData.content = this.currentData.familyDtoList;
              this.tabsData[6].formData = this.currentData.standardSalaryDto;
              const mockData = JSON.parse(JSON.stringify(this.currentData));
              delete mockData.contractSigningDtoList;
              delete mockData.learningExperienceDtoList;
              delete mockData.skillDtoList;
              delete mockData.socialRelationsDtoList;
              delete mockData.workExperienceDtoList;
              delete mockData.familyDtoList;
              delete mockData.standardSalaryDto;
              delete mockData.jobTransferDto;
              delete mockData.certificateDto;

              this.formUpper = mockData;
              this.initSelectData(this.tabsData[this.activeName].configuration);
              this.$refs["formTable_info_6"][0].copyFromData(
                this.tabsData[6].formData
              );
              this.wageType();
              this.getdeptList();
              staffApi.staffList(res.data.content.id).then(res => {
                this.formUpper.picture = res.data.content[0].path;
              });
            }
          })
          .catch(() => {})
          .finally(() => {});
      }
    },
    resetForm() {
      this.resetComponentEdit();
    },
    /**
     * 提交公共校验
     */
    commonValid() {
      // 上部表单校验
      let validUpper = true;
      this.$refs["formUpper"].validate(valid => {
        if (!valid) {
          validUpper = false;
          return;
        }
      });
      // 表格数据校验;
      let detailValid = true;
      let id = true;
      this.tabsData.map((item, index) => {
        if (item.tableData === undefined) {
          return;
        }
        if (item.tableData.content.length > 0 && index < 2) {
          if (!id) {
            return;
          }
          item.tableData.content.map((item2, index2) => {
            if (!item2.politics) {
              detailValid = false;
              this.showMessage("提示", "政治面貌为必填项", "warning");
              id = false;
              return;
            }
          });
        }
      });
      if (validUpper && detailValid) {
        return true;
      } else {
        return false;
      }
    },
    /**
     * 构造参数
     */
    commonMergeParams() {
      if (this.commonValid()) {
        const params = Object.assign({}, this.formUpper, this.extendParams);
        params["jobTransferDto"] = this.tabsData[8].tableData.content;
        params["certificateDto"] = this.tabsData[7].tableData.content;
        params["contractSigningDtoList"] = this.tabsData[5].tableData.content;
        params["familyDtoList"] = this.tabsData[0].tableData.content;
        params[
          "learningExperienceDtoList"
        ] = this.tabsData[2].tableData.content;
        params["skillDtoList"] = this.tabsData[4].tableData.content;
        params["socialRelationsDtoList"] = this.tabsData[1].tableData.content;
        params["workExperienceDtoList"] = this.tabsData[3].tableData.content;
        params.userId = this.id;
        params["standardSalaryDto"] = this.$refs[
          "formTable_info_6"
        ][0].returnFormData();
        return params;
      }
      return null;
    },
    /**
     *按钮列表click事件
     */
    handleClickSave(val) {
      this.stateLoading(val);
      const params = this.commonMergeParams();
      if (params == null) {
        this.stateLoading(val, false);
        return;
      }
      for (let key in params.standardSalaryDto) {
        if (params.standardSalaryDto[key] == "") {
          params.standardSalaryDto[key] = 0;
        }
      }
      staffApi
        .save(params)
        .then(res => {
          if (res.success) {
            if (!this.formUpper.id) {
              this.formUpper.id = res.data.content.id;
            }
            this.currentData = res.data.content;
            this.formUpper =  res.data.content
            this.$message.success("保存成功！");
            this.stateLoading(val, false);
          }else{
            this.stateLoading(val, false);
          }
        })
        .catch(() => {
          this.stateLoading(val, false);
        });
      // }
    },
    /**
     *底部按钮click事件
     */
    handleBtnClick(val) {
      switch (val) {
        case "save":
          this.handleClickSave(val);
          break;
        case "close":
          this.$layer.close(this.layerid);
          bus.$emit("refresh");
          break;
        case "edit_column":
          this.columnConfig();
          break;
      }
    },
    /**
     * 新增员工-自定义布局数据处理
     */
    hanleLayoutData_add() {
      // 原始数据
      const formDataUpperConfig = findConfig("763");
      // console.log(formDataUpperConfig);
      const tableDataConfig_0 = findConfig("764");
      const tableDataConfig_1 = findConfig("765");
      const tableDataConfig_2 = findConfig("766");
      const tableDataConfig_3 = findConfig("767");
      const tableDataConfig_4 = findConfig("768");
      const tableDataConfig_5 = findConfig("769");
      const tableDataConfig_6 = findConfig("984");
      const tableDataConfig_7 = findConfig("985");
      console.log(tableDataConfig_0, "000");
      console.log(tableDataConfig_7, "777");

      const formDataConfig_6 = findConfig("889");
      // 构造编辑列数组
      this.configurationArr = [
        tableDataConfig_0,
        tableDataConfig_1,
        tableDataConfig_2,
        tableDataConfig_3,
        tableDataConfig_4,
        tableDataConfig_5,
        tableDataConfig_6,
        tableDataConfig_7,
        formDataConfig_6
      ];
      // console.log(this.configurationArr);
      // 处理后数据(select数据+操作项添加)
      const formDataUpperConfigCopy = JSON.parse(
        JSON.stringify(formDataUpperConfig)
      );

      const tableDataConfigCopy_0 = JSON.parse(
        JSON.stringify(tableDataConfig_0)
      );
      const tableDataConfigCopy_1 = JSON.parse(
        JSON.stringify(tableDataConfig_1)
      );
      const tableDataConfigCopy_2 = JSON.parse(
        JSON.stringify(tableDataConfig_2)
      );
      const tableDataConfigCopy_3 = JSON.parse(
        JSON.stringify(tableDataConfig_3)
      );
      const tableDataConfigCopy_4 = JSON.parse(
        JSON.stringify(tableDataConfig_4)
      );
      const tableDataConfigCopy_5 = JSON.parse(
        JSON.stringify(tableDataConfig_5)
      );
      const tableDataConfigCopy_6 = JSON.parse(
        JSON.stringify(tableDataConfig_6)
      );
      const tableDataConfigCopy_7 = JSON.parse(
        JSON.stringify(tableDataConfig_7)
      );

      const formDataConfigCopy_6 = JSON.parse(JSON.stringify(formDataConfig_6));

      // 配置布局
      this.add.configurationUpperBak = JSON.parse(
        JSON.stringify(formDataUpperConfigCopy.layoutDetailsDtos)
      );
      tableDataConfigCopy_0.layoutDetailsDtos.push(this.tableOperate);
      tableDataConfigCopy_1.layoutDetailsDtos.push(this.tableOperate);
      tableDataConfigCopy_2.layoutDetailsDtos.push(this.tableOperate);
      tableDataConfigCopy_3.layoutDetailsDtos.push(this.tableOperate);
      tableDataConfigCopy_4.layoutDetailsDtos.push(this.tableOperate);
      tableDataConfigCopy_5.layoutDetailsDtos.push(this.tableOperate);
      tableDataConfigCopy_6.layoutDetailsDtos.push(this.tableOperate);
      tableDataConfigCopy_7.layoutDetailsDtos.push(this.tableOperate);

      tableDataConfigCopy_0.layoutDetailsDtos.push(this.emptyColumn);
      tableDataConfigCopy_1.layoutDetailsDtos.push(this.emptyColumn);
      tableDataConfigCopy_2.layoutDetailsDtos.push(this.emptyColumn);
      tableDataConfigCopy_3.layoutDetailsDtos.push(this.emptyColumn);
      tableDataConfigCopy_4.layoutDetailsDtos.push(this.emptyColumn);
      tableDataConfigCopy_5.layoutDetailsDtos.push(this.emptyColumn);
      tableDataConfigCopy_6.layoutDetailsDtos.push(this.emptyColumn);
      tableDataConfigCopy_7.layoutDetailsDtos.push(this.emptyColumn);

      this.add.configurationUpper = formDataUpperConfigCopy.layoutDetailsDtos;
      // 构造tabTable数据对象
      this.tabsData[0].configuration = tableDataConfigCopy_0.layoutDetailsDtos;
      this.tabsData[1].configuration = tableDataConfigCopy_1.layoutDetailsDtos;
      this.tabsData[2].configuration = tableDataConfigCopy_2.layoutDetailsDtos;
      this.tabsData[3].configuration = tableDataConfigCopy_3.layoutDetailsDtos;
      this.tabsData[4].configuration = tableDataConfigCopy_4.layoutDetailsDtos;
      this.tabsData[5].configuration = tableDataConfigCopy_5.layoutDetailsDtos;
      this.tabsData[7].configuration = tableDataConfigCopy_6.layoutDetailsDtos;
      this.tabsData[8].configuration = tableDataConfigCopy_7.layoutDetailsDtos;

      this.tabsData[6].configuration = formDataConfigCopy_6.layoutDetailsDtos;

      // 遍历添加第一行
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      // 删除
      if (handleType == "delete") {
        this.handleDelete(row);
        return;
      }
    },
    // table行删除
    handleDelete(row) {
      if (row.id) {
        this.tabsData[this.activeName].tableData.content.forEach(
          (item, index) => {
            if (item.id == row.id) {
              this.delList.push(row.id);
              this.tabsData[this.activeName].tableData.content.splice(index, 1);
            }
          }
        );
      } else {
        this.deleteRow(row);
      }
    },
    /**
     * 编辑列/表单
     */
    columnConfig() {
      this.$layer.iframe({
        content: {
          content: ColumnConfig,
          parent: this,
          data: {
            formData: this.configurationArr
          }
        },
        area: ["900px", "650px"],
        title: "栏目设置",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(900, 650)
      });
    },
    /**
     * 编辑列后的更新
     */
    layoutRefresh() {
      // 原始数据
      // const formDataUpperConfig = findConfig("402");
      const tableDataConfig_0 = findConfig("764");
      const tableDataConfig_1 = findConfig("765");
      const tableDataConfig_2 = findConfig("766");
      const tableDataConfig_3 = findConfig("767");
      const tableDataConfig_4 = findConfig("768");
      const tableDataConfig_5 = findConfig("769");
      const tableDataConfig_6 = findConfig("984");
      const tableDataConfig_7 = findConfig("985");
      const formDataConfig_6 = findConfig("889");
      // 构造编辑列数组
      this.configurationArr = [
        tableDataConfig_0,
        tableDataConfig_1,
        tableDataConfig_2,
        tableDataConfig_3,
        tableDataConfig_4,
        tableDataConfig_5,
        formDataConfig_6,
        tableDataConfig_6,
        tableDataConfig_7
      ];
    },
    /**
     * 头像上传成功
     */
    handleAvatarSuccess(res) {
      this.formUpper.picture = res.data.content;
      this.$refs.upload.clearFiles(); // 上传成功之后清除历史记录
    },
    // 头像上传失败
    uploadError(error) {
      if (error) {
        setTimeout(() => {
          this.isShow = false;
          this.importLoading = false;
          this.$message.error("发生一些未知的错误...请稍后重试");
        }, 300);
      }
    },
    // 图片上传前的处理
    beforeAvatarUpload() {
      const params = this.commonMergeParams();
      this.form.resourceId = params.id;

      console.log(this.thisrow, "thisrowthisrow", this.form);
    },
    /**
     * 格式化下拉表单的数据
     */
    async formatSelectData(arr) {
      await getSelectData(arr);
      this.jobDistributionSource = [
        {
          enableLocation: false,
          key: "高级管理",
          label: "高级管理",
          name: null,
          value: "高级管理"
        },
        {
          enableLocation: false,
          key: "财务管理",
          label: "财务管理",
          name: null,
          value: "财务管理"
        },
        {
          enableLocation: false,
          key: "财务人员",
          label: "财务人员",
          name: null,
          value: "财务人员"
        },
        {
          enableLocation: false,
          key: "行政管理",
          label: "行政管理",
          name: null,
          value: "行政管理"
        },
        {
          enableLocation: false,
          key: "行政人员",
          label: "行政人员",
          name: null,
          value: "行政人员"
        },
        {
          enableLocation: false,
          key: "动力设备",
          label: "动力设备",
          name: null,
          value: "动力设备"
        },
        {
          enableLocation: false,
          key: "后勤人员",
          label: "后勤人员",
          name: null,
          value: "后勤人员"
        },
        {
          enableLocation: false,
          key: "销售管理",
          label: "销售管理",
          name: null,
          value: "销售管理"
        },
        {
          enableLocation: false,
          key: "销售人员",
          label: "销售人员",
          name: null,
          value: "销售人员"
        },
        {
          enableLocation: false,
          key: "技术管理",
          label: "技术管理",
          name: null,
          value: "技术管理"
        },
        {
          enableLocation: false,
          key: "技术人员",
          label: "技术人员",
          name: null,
          value: "技术人员"
        },
        {
          enableLocation: false,
          key: "生产管理",
          label: "生产管理",
          name: null,
          value: "生产管理"
        },
        {
          enableLocation: false,
          key: "生产人员",
          label: "生产人员",
          name: null,
          value: "生产人员"
        },
        {
          enableLocation: false,
          key: "生产行政",
          label: "生产行政",
          name: null,
          value: "生产行政"
        },
        {
          enableLocation: false,
          key: "质量管理",
          label: "质量管理",
          name: null,
          value: "质量管理"
        },
        {
          enableLocation: false,
          key: "采购",
          label: "采购",
          name: null,
          value: "采购"
        },
        {
          enableLocation: false,
          key: "仓库",
          label: "仓库",
          name: null,
          value: "仓库"
        },
        {
          enableLocation: false,
          key: "物流",
          label: "物流",
          name: null,
          value: "物流"
        }
      ];
      this.accountNatureSource = [
        {
          enableLocation: false,
          key: "本地居民",
          label: "本地居民",
          name: null,
          value: "本地居民"
        },
        {
          enableLocation: false,
          key: "本地非居民",
          label: "本地非居民",
          name: null,
          value: "本地非居民"
        },
        {
          enableLocation: false,
          key: "外地居民",
          label: "外地居民",
          name: null,
          value: "外地居民"
        },
        {
          enableLocation: false,
          key: "外地非居民",
          label: "外地非居民",
          name: null,
          value: "外地非居民"
        }
      ];
      this.technicalTitlesSource = [
        {
          enableLocation: false,
          key: "无",
          label: "无",
          name: null,
          value: "无"
        },
        {
          enableLocation: false,
          key: "初级工",
          label: "初级工",
          name: null,
          value: "初级工"
        },
        {
          enableLocation: false,
          key: "中级工",
          label: "中级工",
          name: null,
          value: "中级工"
        },
        {
          enableLocation: false,
          key: "高级工",
          label: "高级工",
          name: null,
          value: "高级工"
        },
        {
          enableLocation: false,
          key: "技师",
          label: "技师",
          name: null,
          value: "技师"
        },
        {
          enableLocation: false,
          key: "高级技师",
          label: "高级技师",
          name: null,
          value: "高级技师"
        }
      ];
      arr.forEach(item => {
        switch (item.fieldName) {
          case "workingState":
            this.workingStateSource = item.dataSource;
            break;
          case "socialSecurityType":
            this.socialSecurityTypeSource = item.dataSource;
            break;
          case "disabilityLevel":
            this.disabilityLevelSource = item.dataSource;
            break;
          case "disabilityType":
            this.disabilityTypeSource = item.dataSource;
            break;
          case "politics":
            this.politicsSource = item.dataSource;
            break;
          case "education":
            this.educationSource = item.dataSource;
            break;
          case "marital":
            this.maritalSource = item.dataSource;
            break;
          case "gender":
            this.genderSource = item.dataSource;
            break;
          case "contractCharacter":
            this.contractCharacterSource = [
              {
                enableLocation: false,
                key: "合同工",
                label: "合同工",
                name: null,
                value: "合同工"
              },
              {
                enableLocation: false,
                key: "聘用工",
                label: "聘用工",
                name: null,
                value: "聘用工"
              },
              {
                enableLocation: false,
                key: "劳务工",
                label: "劳务工",
                name: null,
                value: "劳务工"
              },
              {
                enableLocation: false,
                key: "临时工",
                label: "临时工",
                name: null,
                value: "临时工"
              },
              {
                enableLocation: false,
                key: "见习生",
                label: "见习生",
                name: null,
                value: "见习生"
              }
            ];
            break;
          case "contractDeadline":
            this.contractDeadlineSource = [
              {
                enableLocation: false,
                key: "有固定期",
                label: "有固定期",
                name: null,
                value: "有固定期"
              },
              {
                enableLocation: false,
                key: "无固定期",
                label: "无固定期",
                name: null,
                value: "无固定期"
              }
            ];
            break;
          // case "technicalTitles":
          //   break;
          // case "technicalTitles":
          //   break;
          // case "jobDistribution":
          //   break;
        }
      });

      this.$forceUpdate();
    },
    /**
     *表单select赋值
     */
    initSelectData(configuration) {
      setTimeout(() => {
        // 那下拉数据
        this.formatSelectData(configuration);
      }, 500);
    },
    /**
     * 修改table单元格
     */
    handleTableChange() {},
    /**
     * 增加table行
     */
    editTableRow(type) {
      switch (type) {
        case "new":
          if (this.activeName > 6) {
            const activeName = this.activeName * 1 - 1;
            this.tableDataModule[activeName].index = this.tabsData[
              this.activeName
            ].tableData.content.length;
            this.tabsData[this.activeName].tableData.content.push(
              JSON.parse(JSON.stringify(this.tableDataModule[activeName]))
            );
            this.initSelectData(this.tabsData[this.activeName].configuration);
            this.initSelectData(
              JSON.parse(
                JSON.stringify(this.tabsData[this.activeName].configuration)
              )
            );
            return;
          }
          this.tableDataModule[this.activeName].index = this.tabsData[
            this.activeName
          ].tableData.content.length;
          this.tabsData[this.activeName].tableData.content.push(
            JSON.parse(JSON.stringify(this.tableDataModule[this.activeName]))
          );

          this.initSelectData(this.tabsData[this.activeName].configuration);
          this.initSelectData(
            JSON.parse(
              JSON.stringify(this.tabsData[this.activeName].configuration)
            )
          );
          break;
      }
    },
    showMessage(_title, _message, _type) {
      this.$notify({
        title: _title,
        message: _message,
        type: _type
      });
    },
    /**
     * 删除行操作
     */
    deleteRow(row) {
      this.tabsData[this.activeName].tableData.content.map((item, index) => {
        if (row.index == item.index) {
          this.tabsData[this.activeName].tableData.content.splice(index, 1);
        }
      });
    },
    inputChange(val, item) {
      const value = Number(val.replace(/[^\d]/g, ""));
      const fieldName = item.fieldName;
      const obj = this.$refs["formTable_info_6"][0].returnFormData();
      Object.keys(obj).forEach(key => {
        if (key === fieldName) {
          obj[key] = value;
        }
      });
    },

    /**
     *按钮列表click事件
     */
    stateLoading(type, state = true) {
      this.add.buttonList.some(v => {
        if (v.type == type) {
          v.btnLoading = state;
        }
      });
    }
  }
};
</script>
<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
  margin-bottom: 10px;
  padding-bottom: 20px;
}

.material {
  position: absolute;
  right: 0;
  z-index: 999;
}

.documents-title {
  text-align: center;
  font-size: 24px;
  padding-bottom: 20px;
  font-weight: bold;
}

.documents-title-deleted {
  text-align: center;
  font-size: 19px;
  padding-bottom: 0px;
  padding-left: 2px;
  padding-right: 2px;
  font-weight: bold;
  color: red;
  border-width: 3px;
  border-width: initial;
  border-style: solid;
}

.app-container ::v-deep .el-divider--horizontal {
  margin: 10px 0;
}

.formUpper {
  display: flex;
  flex-wrap: wrap;
}

.avatar {
  width: 100%;
  height: 100%;
}

::v-deep .avatar-uploader {
  height: 90%;
}

::v-deep .avatar-uploader .el-upload {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
