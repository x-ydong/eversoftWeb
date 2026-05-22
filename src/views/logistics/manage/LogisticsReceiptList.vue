<template>
  <div style="width: 100%">
    <AdvancedForm
      :configuration="tableConfiguration"
      :tableData="tableData"
      @queryTableData="getTableData"
      :tableHeight="350"
      :pager.sync="pager"
      :deliveryButtonData="buttonData"
      :deliveryButtonShow="true"
      @tableBtnClick="tableBtnClick"
      v-loading="loading"
    >
      <template slot="selection">
        <el-table-column type="selection" width="55"/>
      </template>
    </AdvancedForm>
    <!-- 回单记录 -->
    <el-dialog
      v-if="showRecord"
      class="record-dialog"
      append-to-body
      :visible.sync="showRecord"
      width="70%"
      style="margin-top: 12vh"
      title="物流回单记录"
    >
    <el-table
      ref="table"
      stripe
      highlight-current-row
      :data="record.data"
      :header-cell-style="{ backgroundColor: '#f9f9fb' }"
      v-loading="recordLoading"
      max-height="350"
    >
      <el-table-column :show-overflow-tooltip="true" label="数量" align="center" prop="number" />
      <!-- <el-table-column :show-overflow-tooltip="true" label="单价" align="center" prop="price" /> -->
      <el-table-column :show-overflow-tooltip="true" label="收货人" align="center" prop="receivePeople" />
      <el-table-column :show-overflow-tooltip="true" label="收货时间" align="center" prop="receiveTime" />
      <el-table-column :show-overflow-tooltip="true" label="备注" align="center" prop="remark" />
      <!-- <el-table-column label="操作" align="center">
        <template slot-scope="scope">
          <el-button size="mini" type="primary" @click="back(scope.row)">
            驳回
          </el-button>
        </template>
      </el-table-column> -->
    </el-table>
    </el-dialog>
  </div>
</template>
<script>
import AdvancedForm from "@/components/AdvancedForm";
import { findConfig } from "@/utils/configuration.js";
import * as transportApi from "@/api/logistics/transport";
export default {
  components: {
    AdvancedForm,
  },
  props: {
    layerid: {
      // 自动注入的layerid
      type: String,
      default: "",
    },
    postData: {
      type: Object,
      default: () => {
        return {};
      },
    },
  },
  data() {
    return {
      loading:false,
      pager:{
        current:1,
        size:10
      },
      recordLoading:false,
      record:{
        data:[]
      },
      showRecord:false,
      tableConfiguration: [],
      tableData: {
        content: [],
      },
      emptyColumn: {
        visible: true,
      },
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 100,
        visible: true,
        buttonData: [
          {
            type: "text",
            handleType: "sureReceipt",
            text: "确定",
          },
          {
            type: "text",
            handleType: "record",
            text: "记录",
          },
        ],
      },
      buttonData: [],
      // recordButtonData:[
      //   {
      //     type: "text",
      //     handleType: "bohui",
      //     text: "驳回",
      //   }
      // ],
      transportDetailsId:null
    };
  },
  created() {
    // console.log(this.postData, "postData");
    // 物流回单列表表格配置
    let tableConfig = findConfig("709");
    // console.log(tableConfig,777);
    let tableConfigCopy = JSON.parse(JSON.stringify(tableConfig));
    tableConfigCopy.layoutDetailsDtos.push(this.emptyColumn);
    tableConfigCopy.layoutDetailsDtos.push(this.tableOperate);
    this.tableConfiguration = tableConfigCopy.layoutDetailsDtos;
    if(this.postData.state=='FINISHED'){
      this.tableConfiguration.forEach(item=>{
      item.readonly=true
    });
    this.tableOperate.buttonData.splice(0,1)
    }
    
    this.getTableData();
  },
  methods: {
    recordTableBtnClick(){},
  
    initRecoreData(params){
      this.recordLoading=true
      transportApi.transportListRecord(params).then(res=>{
        if(res.success){
          this.record.data = res.data.content;
          this.recordLoading=false
        }
      })
      
    },
    /*
    back(row){
      console.log(row,"驳回");
      this.pager.size=10
      this.pager.current=1
      this.initRecoreData(this.transportDetailsId,this.pager)
    }, */
    tableBtnClick(row, handleType) {
      // console.log(row, handleType);
      // this.transportDetailsId=row.transportDetailsId
      switch(handleType){
        case "record":
          this.showRecord=true
          // this.initRecoreData(row.transportDetailsId,this.pager)
          this.initRecoreData({id:row.id})
          break;
        case "sureReceipt":
          this.sureColumn(row)
          break;
      }
    },
    // 确定按钮
    sureColumn(row){
      if(!row.receiveTime){
         this.$message({
          message: '请输入收货时间',
          type: 'warning'
        });
        return
      }
      if(row.receiveNumber<=0){
         this.$message({
          message: '请输入收货数量',
          type: 'warning'
        });
        return
      }
      transportApi.transportListSure(row).then(res=>{
        if(res.success){
          this.getTableData()
          this.$message.success("回单成功")
          }
      })
    },
    getTableData() {
        this.loading = true;
      transportApi.transportList({id:this.postData.id}).then(res=>{
        this.tableData.content = res.data.content;
        //本次收获数量等于剩余数量
        this.tableData.content.forEach(it => {
          it.receiveNumber=it.remainingNumber
        });
        this.loading = false;
      })
    },
  },
};
</script>
<style scoped>
::v-deep .el-dialog__body{
  padding: 0px 20px 30px 20px;
}
</style>
