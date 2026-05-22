<template>
  <div class="form-content">
    <!-- 头部 -->
    <div class="dialog-title">
      <!-- <div>
        <span class="label">部门:</span>
        <el-select
          style="width: 100%"
          v-model="formData.deptId"
          placeholder="请选择"
        >
          <el-option
            v-for="item in dept"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </div> -->
      <div>
        <span class="label">业务员:</span>
        <el-select
          style="width: 100%"
          v-model="formData.salesmanId"
          placeholder="请选择"
        >
          <el-option
            v-for="item in salesman"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </div>
    </div>
    <div class="detail-content">
      <el-form ref="form" :model="formData" label-width="105px" :rules="rules">
        <div class="formRow">
          <div class="formRow-content" style="flex: 0 0 100%">
            <el-row>
              <el-col :span="6">
                <el-form-item size="mini" label="客户名称" prop="customerName">
                  <el-input v-model="formData.customerName" readonly />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item size="mini" label="业务门票时间" prop="date">
                  <el-date-picker
                    v-model="formData.date"
                    type="date"
                    style="width: 100%"
                    value-format="yyyy-MM-dd"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item size="mini" label="客户等级" prop="customerLvId">
                  <el-select
                    style="width: 100%"
                    v-model="formData.customerLvId"
                    placeholder="请选择"
                  >
                    <el-option
                      v-for="item in customerLv"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item size="mini" label="商机类型" prop="chanceTypeId">
                  <el-select
                    style="width: 100%"
                    v-model="formData.chanceTypeId"
                    placeholder="请选择"
                  >
                    <el-option
                      v-for="item in chanceType"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="8">
                <el-form-item size="mini" label="核心需求" prop="core">
                  <el-input v-model="formData.core" placeholder="请输入" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item size="mini" label="其他需求" prop="secondary">
                  <el-input v-model="formData.secondary" placeholder="请输入" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item size="mini" label="现有系统" prop="sys">
                  <el-input v-model="formData.sys" placeholder="请输入" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="8">
                <el-form-item
                  size="mini"
                  label="预计签约"
                  prop="expectedSigning"
                >
                  <el-date-picker
                    v-model="formData.expectedSigning"
                    type="date"
                    style="width: 100%"
                    value-format="yyyy-MM-dd"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item
                  size="mini"
                  label="预计推荐软件"
                  prop="expectedSoftware"
                >
                  <el-input
                    v-model="formData.expectedSoftware"
                    placeholder="请输入"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item
                  size="mini"
                  label="预计合同金额"
                  prop="expectedAmount"
                >
                  <el-input
                    v-model="formData.expectedAmount"
                    placeholder="请输入"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="8">
                <el-form-item
                  size="mini"
                  label="企业性质"
                  prop="businessNature"
                >
                  <el-select
                    style="width: 100%"
                    v-model="formData.businessNature"
                    placeholder="请选择"
                  >
                    <el-option
                      v-for="item in businessNatures"
                      :label="item.name"
                      :value="item.id"
                      :key="item.id"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item size="mini" label="行业地位" prop="standing">
                  <el-select
                    style="width: 100%"
                    v-model="formData.standing"
                    placeholder="请选择"
                  >
                    <el-option
                      v-for="item in standings"
                      :label="item.name"
                      :value="item.id"
                      :key="item.id"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item
                  size="mini"
                  label="生产计划模式"
                  prop="productionScheduleType"
                >
                  <el-select
                    style="width: 100%"
                    v-model="formData.productionScheduleTypes"
                    placeholder="请选择"
                  >
                    <el-option
                      v-for="item in standings"
                      :label="item.name"
                      :value="item.id"
                      :key="item.id"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
          </div>
        </div>
        <div class="formRow">
          <div class="formRow-placeholder"></div>
          <div class="formRow-title">主营业务产品</div>
          <div class="formRow-content" style="padding: 13px 8px">
            <el-input
              type="textarea"
              :rows="6"
              v-model="formData.mainProducts"
              placeholder="请输入"
            ></el-input>
          </div>
        </div>
        <div class="formRow">
          <div class="formRow-placeholder"></div>
          <div class="formRow-title">资料收集</div>
          <div class="formRow-content">
            <el-row>
              <el-col :span="8">
                <el-form-item
                  size="mini"
                  label="销售订单格式"
                  prop="orderFormat"
                >
                  <el-select
                    style="width: 100%"
                    v-model="formData.orderFormat"
                    placeholder="请选择"
                  >
                    <el-option label="未收集" value="未收集" />
                    <el-option label="已收集" value="已收集" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item
                  size="mini"
                  label="典型BOM结构"
                  prop="bomStructure"
                >
                  <el-select
                    style="width: 100%"
                    v-model="formData.bomStructure"
                    placeholder="请选择"
                  >
                    <el-option label="未收集" value="未收集" />
                    <el-option label="已收集" value="已收集" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item
                  size="mini"
                  label="流转卡/报工单"
                  prop="travelerCard"
                >
                  <el-select
                    style="width: 100%"
                    v-model="formData.travelerCard"
                    placeholder="请选择"
                  >
                    <el-option label="未收集" value="未收集" />
                    <el-option label="已收集" value="已收集" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="8">
                <el-form-item
                  size="mini"
                  label="计划下达格式"
                  prop="issuanceFormat"
                >
                  <el-select
                    style="width: 100%"
                    v-model="formData.issuanceFormat"
                    placeholder="请选择"
                  >
                    <el-option label="未收集" value="未收集" />
                    <el-option label="已收集" value="已收集" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item
                  size="mini"
                  label="典型产品工艺路线"
                  prop="processFlow"
                >
                  <el-select
                    style="width: 100%"
                    v-model="formData.processFlow"
                    placeholder="请选择"
                  >
                    <el-option label="未收集" value="未收集" />
                    <el-option label="已收集" value="已收集" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item size="mini" label="设备清单" prop="machineList">
                  <el-select
                    style="width: 100%"
                    v-model="formData.machineList"
                    placeholder="请选择"
                  >
                    <el-option label="未收集" value="未收集" />
                    <el-option label="已收集" value="已收集" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="8">
                <el-form-item size="mini" label="核价逻辑" prop="pricingLogic">
                  <el-select
                    style="width: 100%"
                    v-model="formData.pricingLogic"
                    placeholder="请选择"
                  >
                    <el-option label="未收集" value="未收集" />
                    <el-option label="已收集" value="已收集" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item
                  size="mini"
                  label="计件工资逻辑"
                  prop="wagesLogic"
                >
                  <el-select
                    style="width: 100%"
                    v-model="formData.wagesLogic"
                    placeholder="请选择"
                  >
                    <el-option label="未收集" value="未收集" />
                    <el-option label="已收集" value="已收集" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item
                  size="mini"
                  label="成本工价逻辑	"
                  prop="workPriceLogic"
                >
                  <el-select
                    style="width: 100%"
                    v-model="formData.workPriceLogic"
                    placeholder="请选择"
                  >
                    <el-option label="未收集" value="未收集" />
                    <el-option label="已收集" value="已收集" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="8">
                <el-form-item
                  size="mini"
                  label="组织架构"
                  prop="organizationalStructure"
                >
                  <el-select
                    style="width: 100%"
                    v-model="formData.organizationalStructure"
                    placeholder="请选择"
                  >
                    <el-option label="未收集" value="未收集" />
                    <el-option label="已收集" value="已收集" />
                  </el-select>
                </el-form-item>
              </el-col>
              <!-- 组织人员数量 -->
              <el-col :span="8">
                <el-form-item
                  size="mini"
                  label="组织人员状态"
                  prop="organizationalState"
                >
                  <el-select
                    style="width: 100%"
                    v-model="formData.organizationalState"
                    placeholder="请选择"
                  >
                    <el-option label="未收集" :value="0" />
                    <el-option label="已收集" :value="1" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item size="mini" label="其他" prop="other">
                  <el-input v-model="formData.other" placeholder="请输入" />
                </el-form-item>
              </el-col>
            </el-row>
          </div>
        </div>
        <div class="formRow">
          <div class="formRow-placeholder"></div>
          <div class="formRow-title">资料附件</div>
          <div class="formRow-content">
            <el-form-item size="mini" label="" label-width="15px">
              <el-upload
                ref="elupload"
                :action="baseUrl + '/oss/save'"
                :headers="headers"
                :on-remove="handleRemove"
                :on-preview="handlePreview"
                multiple
                :on-success="handleAvatarSuccess"
                :file-list="imgs"
                name="multipartFile"
              >
                <el-button size="small" type="info">点击上传</el-button>
              </el-upload>
            </el-form-item>
          </div>
        </div>
        <!-- <div class="formRow">
          <div class="formRow-placeholder"></div>
          <div class="formRow-title">产品工艺路线</div>
          <div class="formRow-content" style="padding: 13px 8px">
            <el-input
              type="textarea"
              :rows="6"
              v-model="formData.processFlowDesc"
              placeholder="请输入"
            ></el-input>
          </div>
        </div> -->

        <div class="formRow">
          <div class="formRow-placeholder"></div>
          <div class="formRow-title">客户画像</div>
          <div class="formRow-content">
            <el-row>
              <el-col :span="8">
                <el-form-item size="mini" label="总分" prop="grade">
                  <el-input v-model="grade" readonly placeholder="请输入" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-table
                :data="formData.portraitDtoList"
                border
                size="mini"
                cell-class-name="cellclass"
                style="width: 100%"
              >
                <el-table-column align="center" width="55">
                  <template slot-scope="scope">
                    <el-checkbox v-model="scope.row.isFlag" />
                  </template>
                </el-table-column>
                <el-table-column
                  type="index"
                  label="序号"
                  align="center"
                  width="50"
                >
                </el-table-column>
                <el-table-column
                  align="center"
                  prop="assessUserId"
                  label="描述"
                >
                  <template slot-scope="{ row }">
                    <el-input v-model="row.message" placeholder="请输入" />
                  </template>
                </el-table-column>
                <el-table-column align="center" prop="score" label="分值">
                  <template slot-scope="{ row }">
                    <el-input
                      v-model="row.score"
                      oninput="value=value.replace(/^\D*(\d*(?:\.\d{0,2})?).*$/g, '$1')"
                      placeholder="请输入"
                    />
                  </template>
                </el-table-column>
                <el-table-column
                  label="操作"
                  align="center"
                  width="120"
                  fixed="right"
                >
                  <template slot="header">
                    <div class="plus">
                      操作
                      <el-button
                        size="mini"
                        icon="el-icon-plus"
                        @click="addDeatils('portraitDtoList')"
                      />
                    </div>
                  </template>
                  <template slot-scope="scope">
                    <el-button
                      icon="el-icon-delete"
                      size="mini"
                      type="danger"
                      class="delOld"
                      @click="delDeatils(scope.$index, 'portraitDtoList')"
                    />
                  </template>
                </el-table-column>
              </el-table>
            </el-row>
          </div>
        </div>

        <div class="formRow">
          <div class="formRow-placeholder"></div>
          <div class="formRow-title">需求汇总</div>
          <div class="formRow-content">
            <el-row>
              <el-col :span="8">
                <el-form-item
                  size="mini"
                  label-width="110px"
                  label="老板是否已访谈"
                  prop="isInterview"
                >
                  <el-checkbox v-model="formData.isInterview" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item
                  size="mini"
                  label="决策关注议题"
                  prop="valueProposition"
                >
                  <el-input
                    v-model="formData.valueProposition"
                    placeholder="请输入"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item size="mini" label="议题把握度" prop="progress">
                  <el-input v-model="formData.progress" placeholder="请输入" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-form-item
                size="mini"
                label="决策层需求"
                prop="decisionRequirements"
              >
                <el-input
                  v-model="formData.decisionRequirements"
                  placeholder="请输入"
                />
              </el-form-item>
            </el-row>
            <el-row>
              <el-form-item
                size="mini"
                label="未来发展战略"
                prop="futureStrategy"
              >
                <el-input
                  v-model="formData.futureStrategy"
                  placeholder="请输入"
                />
              </el-form-item>
            </el-row>
            <el-row>
              <el-form-item size="mini" label="决策流程" prop="decisionProcess">
                <el-input
                  v-model="formData.decisionProcess"
                  placeholder="请输入"
                />
              </el-form-item>
            </el-row>
            <el-row>
              <el-form-item
                size="mini"
                label="触发动机"
                prop="triggerMotivation"
              >
                <el-input
                  v-model="formData.triggerMotivation"
                  placeholder="请输入"
                />
              </el-form-item>
            </el-row>
            <el-row>
              <el-form-item size="mini" label="核心需求汇总" prop="summary">
                <el-input v-model="formData.summary" placeholder="请输入" />
              </el-form-item>
            </el-row>

            <el-row>
              <el-col :span="12">
                <el-form-item
                  size="mini"
                  label="项目规划时程："
                  prop="projectPlanningSchedule"
                >
                  <el-input
                    v-model="formData.projectPlanningSchedule"
                    placeholder="请输入"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item
                  size="mini"
                  label="是否立项："
                  prop="isInitiation"
                >
                  <el-checkbox v-model="formData.isInitiation" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-form-item size="mini" label="预算" prop="budgetDesc">
                <el-input v-model="formData.budgetDesc" placeholder="请输入" />
              </el-form-item>
            </el-row>
            <el-row>
              <el-form-item size="mini" label="竞争对手" prop="competitors">
                <el-input v-model="formData.competitors" placeholder="请输入" />
              </el-form-item>
            </el-row>
            <el-row>
              <el-form-item
                size="mini"
                label="竞争状况"
                prop="competitiveSituation"
              >
                <el-input
                  v-model="formData.competitiveSituation"
                  placeholder="请输入"
                />
              </el-form-item>
            </el-row>
          </div>
        </div>

        <div class="formRow">
          <div class="formRow-placeholder"></div>
          <div class="formRow-title">项目关键人</div>
          <div class="formRow-content">
            <el-row>
              <el-table
                :data="formData.keyPersonDtoList"
                border
                size="mini"
                cell-class-name="cellclass"
                style="width: 100%"
              >
                <el-table-column align="center" prop="role" label="角色">
                  <template slot-scope="{ row }">
                    <el-input v-model="row.role" placeholder="请输入" />
                  </template>
                </el-table-column>
                <el-table-column align="center" prop="position" label="职位">
                  <template slot-scope="{ row }">
                    <el-input v-model="row.position" placeholder="请输入" />
                  </template>
                </el-table-column>
                <el-table-column align="center" prop="name" label="姓名">
                  <template slot-scope="{ row }">
                    <el-input v-model="row.name" placeholder="请输入" />
                  </template>
                </el-table-column>
                <el-table-column align="center" prop="gender" label="性别">
                  <template slot-scope="{ row }">
                    <el-select v-model="row.gender" placeholder="请选择">
                      <el-option
                        v-for="item in [
                          {
                            value: '男',
                            label: '男',
                          },
                          {
                            value: '女',
                            label: '女',
                          },
                        ]"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                      >
                      </el-option>
                    </el-select>
                    <!-- <el-input v-model="row.gender" placeholder="请输入" /> -->
                  </template>
                </el-table-column>

                <el-table-column align="center" prop="age" label="年龄">
                  <template slot-scope="{ row }">
                    <el-input v-model="row.age" placeholder="请输入" />
                  </template>
                </el-table-column>
                <el-table-column align="center" prop="hobby	" label="爱好">
                  <template slot-scope="{ row }">
                    <el-input v-model="row.hobby" placeholder="请输入" />
                  </template>
                </el-table-column>
                <el-table-column align="center" prop="family" label="家庭情况">
                  <template slot-scope="{ row }">
                    <el-input v-model="row.family" placeholder="请输入" />
                  </template>
                </el-table-column>
                <el-table-column
                  align="center"
                  prop="importance"
                  label="重要性"
                >
                  <template slot-scope="{ row }">
                    <el-select
                      style="width: 100%"
                      v-model="row.importance"
                      placeholder="请选择"
                    >
                      <el-option
                        v-for="item in importances"
                        :label="item.name"
                        :value="item.id"
                        :key="item.id"
                      />
                    </el-select>
                  </template>
                </el-table-column>
                <el-table-column align="center" prop="remark" label="其他">
                  <template slot-scope="{ row }">
                    <el-input v-model="row.remark" placeholder="请输入" />
                  </template>
                </el-table-column>
                <el-table-column
                  label="操作"
                  align="center"
                  width="120"
                  fixed="right"
                >
                  <template slot="header">
                    <div class="plus">
                      操作
                      <el-button
                        size="mini"
                        icon="el-icon-plus"
                        @click="addDeatils('keyPersonDtoList')"
                      />
                    </div>
                  </template>
                  <template slot-scope="scope">
                    <el-button
                      icon="el-icon-delete"
                      size="mini"
                      type="danger"
                      class="delOld"
                      @click="delDeatils(scope.$index, 'keyPersonDtoList')"
                    />
                  </template>
                </el-table-column>
              </el-table>
            </el-row>
          </div>
        </div>
      </el-form>
    </div>
    <div style="height: 60px" />
    <div class="buttons">
      <el-button :loading="saveLoading" @click="save">保存</el-button>
      <el-button @click="close">关闭</el-button>
    </div>
  </div>
</template>

<script>
import {
  getReport,
  saveReport,
  customerLv,
  getuser,
  getDept,
  getChanceType,
} from "@/api/crm/chance";
import DateRangePicker from "@/components/DateRangePicker";
import { getToken } from "@/utils/auth";
import { getDictsDetail } from "@/api/base/dict";
import { openWindowsLink } from "@/utils";
export default {
  props: {
    layerid: {
      type: String,
    },
    rowData: {
      type: Object,
    },
  },
  components: {
    DateRangePicker,
  },
  computed: {
    grade() {
      let num = 0;
      const arr = this.formData.portraitDtoList.filter((item) => item.isFlag);
      arr.forEach((item) => {
        num += Number(item.score);
      });
      return num;
    },
    headers() {
      return {
        Authorization: getToken(),
        db: sessionStorage.getItem("dbName"),
      };
    },
  },
  data() {
    return {
      baseUrl:
        process.env.NODE_ENV === "development"
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      imgs: [],
      formData: {
        salesmanId: "",
        deptId: "",
        bomStructure: "",
        budgetDesc: "",
        businessNature: "",
        chanceId: "",
        chanceType: "",
        chanceTypeId: "",
        competitiveSituation: "",
        competitors: "",
        core: "",
        customerId: "",
        customerLv: "",
        customerLvId: "",
        customerName: "",
        date: "",
        decisionProcess: "",
        decisionRequirements: "",
        expectedAmount: 0,
        expectedSigning: "",
        expectedSoftware: "",
        futureStrategy: "",
        gmtCreate: "",
        gmtModified: "",
        id: "",
        isInitiation: true,
        isInterview: true,
        issuanceFormat: "",
        keyPersonDtoList: [],
        machineList: "",
        mainProducts: "",
        orderFormat: "",
        organizationalState: 0,
        organizationalStructure: "",
        other: "",
        picture: [],
        portraitDtoList: [
          {
            gmtCreate: "",
            gmtModified: "",
            id: "",
            message: "IPO、创业板上市（营收不限）有集团化发展计划",
            pid: "",
            score: 0,
            isFlag: false,
          },
          {
            gmtCreate: "",
            gmtModified: "",
            id: "",
            message: "重要大客户要求等外部压力",
            pid: "",
            score: 0,
            isFlag: false,
          },
          {
            gmtCreate: "",
            gmtModified: "",
            id: "",
            message: "有扩厂与集团化发展规划",
            pid: "",
            score: 0,
            isFlag: false,
          },
          {
            gmtCreate: "",
            gmtModified: "",
            id: "",
            message: "有智能制造或两化融合需求",
            pid: "",
            score: 0,
            isFlag: false,
          },
          {
            gmtCreate: "",
            gmtModified: "",
            id: "",
            message: "有全程质量追溯需求",
            pid: "",
            score: 0,
            isFlag: false,
          },
          {
            gmtCreate: "",
            gmtModified: "",
            id: "",
            message: "细分行业隐形冠军及前三",
            pid: "",
            score: 0,
            isFlag: false,
          },
          {
            gmtCreate: "",
            gmtModified: "",
            id: "",
            message: "高新技术企业，有自主研发",
            pid: "",
            score: 0,
            isFlag: false,
          },
          {
            gmtCreate: "",
            gmtModified: "",
            id: "",
            message: "高成长，营收增长迅速（30%+）",
            pid: "",
            score: 0,
            isFlag: false,
          },
          {
            gmtCreate: "",
            gmtModified: "",
            id: "",
            message: "纳税大户（超1000万）",
            pid: "",
            score: 0,
            isFlag: false,
          },
          {
            gmtCreate: "",
            gmtModified: "",
            id: "",
            message: "有信息化基础，但应用效果不佳",
            pid: "",
            score: 0,
            isFlag: false,
          },
        ],
        pricingLogic: "",
        processFlow: "",
        processFlowDesc: "",
        productionScheduleType: "",
        progress: "",
        projectPlanningSchedule: "",
        secondary: "",
        standing: "",
        summary: "",
        sys: "",
        travelerCard: "",
        triggerMotivation: "",
        valueProposition: "",
        wagesLogic: "",
        workPriceLogic: "",
      },
      rules: {
        value: [
          {
            required: true,
            message: "请选择活动区域",
            trigger: ["blur", "change"],
          },
        ],
      },
      tableData: [],
      saveLoading: false,
      customerLv: [],
      salesman: [],
      dept: [],
      chanceType: [],

      // 企业性质
      businessNatures: [],
      // 行业地位
      standings: [],
      // 生产计划模式
      productionScheduleTypes: [],
      // 重要性
      importances: [],
    };
  },
  created() {
    this.getReport();
    customerLv().then((res) => {
      if (res.success) {
        this.customerLv = res.data.content;
      }
    });
    getuser().then((res) => {
      if (res.success) {
        this.salesman = res.data.content;
      }
    });
    getDept().then((res) => {
      if (res.success) {
        this.dept = res.data.content;
      }
    });
    getChanceType().then((res) => {
      if (res.success) {
        this.chanceType = res.data.content;
      }
    });
    this.getAllDict();
  },
  methods: {
    async getAllDict() {
      const res1 = await getDictsDetail({
        type: "企业性质",
        enable: false,
        current: 1,
        size: 99999,
      });
      if (res1.success) {
        this.businessNatures = res1.data.content;
      }

      const res2 = await getDictsDetail({
        type: "行业地位",
        enable: false,
        current: 1,
        size: 99999,
      });

      if (res2.success) {
        this.standings = res2.data.content;
      }

      const res3 = await getDictsDetail({
        type: "生产计划模式",
        enable: false,
        current: 1,
        size: 99999,
      });
      if (res3.success) {
        this.productionScheduleTypes = res3.data.content;
      }

      const res4 = await getDictsDetail({
        type: "重要性",
        enable: false,
        current: 1,
        size: 99999,
      });
      if (res4.success) {
        this.importances = res4.data.content;
      }
    },
    close() {
      this.$layer.close(this.layerid);
    },
    addDeatils(fieldName) {
      let obj = {};
      if (fieldName == "portraitDtoList") {
        obj = {
          message: "",
          score: "",
          isFlag: false,
        };
      } else {
        obj = {
          age: 0,
          family: "",
          gender: "",
          gmtCreate: "",
          gmtModified: "",
          hobby: "",
          id: "",
          importance: "",
          name: "",
          pid: "",
          position: "",
          remark: "",
          role: "",
        };
      }
      this.formData[fieldName].push(obj);
    },
    delDeatils(index, fieldName) {
      this.formData[fieldName] = this.formData[fieldName].filter(
        (el, elIndex) => {
          return index !== elIndex;
        }
      );
    },
    async save() {
      this.saveLoading = true;
      const res = await saveReport(this.formData);
      if (res.success) {
        this.formData = res.data.content;
        this.$message.success("保存成功!");
        this.saveLoading = false;
      } else {
        this.saveLoading = false;
      }
    },
    async getReport() {
      const res = await getReport(this.rowData.id);
      if (res.success) {
        if (!res.data.content) {
          this.formData.chanceId = this.rowData.id;
          this.formData.customerName = this.rowData.customerName;
          this.formData.customerLvId = this.rowData.customerLvId;
          this.formData.salesmanId = this.rowData.salesmanId;
        } else {
          this.formData = res.data.content;
          this.imgs = this.formData.picture.map((item) => {
            return {
              name: item.slice(item.lastIndexOf("-") + 1, item.length),
              url: item,
            };
          });
        }
      }
    },

    // 文件上传成功时的钩子
    handleAvatarSuccess(res, file, fileList) {
      console.log(fileList, fileList.length, "fileList");
      //把本地图片路径换成上传后的在线地址
      fileList[fileList.length - 1].url = res.data.content;
      this.imgs = fileList;
      this.formData.picture.push(res.data.content);
    },

    // 删除图片
    async handleRemove(file, fileList) {
      this.imgs = fileList;
      this.formData.picture = this.imgs.map((item) => item.url);
    },
    handlePreview(file) {
      // openWindowsLink(file.url, file.name);
      // console.log(file, "sss");
      const a = document.createElement("a");
      a.href = file.url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click(); // 触发a标签点击事件
      document.body.removeChild(a);
    },
  },
};
</script>

<style lang="scss" scoped>
.vl-notify-content {
  position: relative;
}
.form-content {
  background-color: #fafafa;
  width: 100%;

  // 头部
  .dialog-title {
    height: 45px;
    padding: 10px 25px;
    font-size: 14px;
    background-color: #e2e0e1;
    border-top-left-radius: 5px;
    border-top-right-radius: 5px;
    display: flex;
    align-items: center;
    > div {
      display: flex;
      align-items: center;
      margin-right: 10px;
      .label {
        font-weight: 700;
        white-space: nowrap;
        margin: 10px;
      }
    }
  }
  //主体
  .detail-content {
    font-size: 16px;
    ::v-deep.is-disabled .el-input__inner {
      color: #606266;
    }
    .formRow:first-child {
      border-top: 1px solid #e2e0e1;
    }
    .formRow:last-child .formRow-content {
      padding-top: 0;
    }
    .formRow {
      overflow: hidden;
      display: flex;
      align-items: center;
      border: 1px solid #e2e0e1;
      border-top: none;
      border-radius: 5px;
      position: relative;
      .formRow-placeholder {
        flex: 0 0 70px;
        width: 70px;
      }
      .formRow-title {
        position: absolute;
        top: 0;
        width: 70px;
        height: 100%;
        text-align: center;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: #999da5;
        font-weight: 700;
        color: #fff;
      }
      .formRow-content {
        padding-top: 13px;
        flex: 0 0 calc(100% - 70px);
      }
      .el-row {
        padding-right: 8px;
      }
    }

    .el-form {
      ::v-deep .el-form-item--mini {
        margin-bottom: 13px;
      }
    }
  }
  //底部按钮
  .buttons {
    border-top: 1px solid #ccc;
    width: 100%;
    display: flex;
    justify-content: flex-start;
    padding: 10px;
    background-color: #e2e0e1;
    border-radius: 3px;
    position: absolute;
    bottom: 0;
    left: 0;
    z-index: 10;
  }
}

.el-table {
  ::v-deep .el-table td.cellclass {
    text-align: center !important;
  }
  ::v-deep th {
    height: 23px !important;
    padding: 0 !important;
    background-color: #999da5;
    border-radius: 2px;
    border: solid 1px rgba(0, 0, 0, 0.15);
    font-size: 12px;
    font-weight: normal;
    color: #ffffff;
  }
  // 加号
  .plus {
    display: flex;
    align-items: center;
    justify-content: center;
    .el-button {
      padding: 6px 12px;
      border: none;
      background-color: #999da5;
      color: #ffffff;
    }
  }
  .el-button.delOld {
    padding: 0;
    border: none;
    width: 16px;
    height: 16px;
    background-color: rgba(255, 255, 255, 0.1);
    color: #676767;
    ::v-deep .el-icon-delete {
      font-size: 16px;
    }
  }
  ::v-deep .el-select {
    min-width: 130px;
    width: 100%;
  }
  ::v-deep td {
    padding: 0;
    .cell {
      padding: 0 !important;
    }
  }
  ::v-deep table {
    background-color: #ececec;
  }
  ::v-deep .el-table__row:nth-of-type(odd) {
    background-color: rgba(250, 250, 250, 0.1);
  }
  ::v-deep .el-table__row:nth-of-type(even) {
    background-color: #ececec;
    td {
      background-color: #fff;
    }
  }
  ::v-deep .el-input-number {
    width: 100%;
    height: 28px !important;
    min-width: 110px !important;
    line-height: 28px !important;
    .el-input__inner {
      height: 28px !important;
      line-height: 28px !important;
    }
  }
  ::v-deep .el-input-number__decrease {
    height: 24px;
    top: 2px;
    line-height: 24px;
  }
  ::v-deep .el-input-number__increase {
    height: 24px;
    top: 2px;
    line-height: 24px;
  }
}
</style>
